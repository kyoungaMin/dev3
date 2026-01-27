"""
Search Service for babiyagida MVP
- Symptom-based food/prescription recommendation
- Ingredient-based search with efficacy lookup
- Request deduplication and quota management
"""
import json
from datetime import datetime, timedelta, timezone
from typing import Optional, List, Dict, Any

from .supabase_client import get_supabase_client, get_service_client
from ..utils.hash_utils import compute_request_hash


# Result type constants
TYPE_FOOD = "food"
TYPE_PRESCRIPTION = "prescription"

# TTL for request cache (24 hours)
CACHE_TTL_HOURS = 24


def search_symptom(
    query: str,
    top_k: int = 8,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Search foods/prescriptions by symptom query.
    
    Flow:
    1. Check request_dedupe cache
    2. Check user quota (if user_id provided)
    3. Perform search (keyword-based for MVP, vector reranking planned)
    4. Cache result and return
    
    Args:
        query: Natural language symptom description (e.g., "머리가 아플 때")
        top_k: Maximum number of results
        user_id: Optional user ID for personalization and quota
    
    Returns:
        List of result dicts with standard format
    """
    client = get_supabase_client()
    request_hash = compute_request_hash("symptom", query, top_k=top_k)
    
    # 1. Check cache
    cached = _get_cached_result(client, user_id, request_hash)
    if cached is not None:
        _log_search(client, user_id, query, "symptom", cached, cache_hit=True)
        return cached
    
    # 2. Check quota (degrade mode if exceeded)
    quota_ok = _check_quota(client, user_id) if user_id else True
    
    # 3. Perform search
    # MVP: Keyword-based search on modern_disease, indication, disease_read
    # TODO: Add vector search with embedding when ready
    results = _search_by_symptom_keyword(client, query, top_k, use_ai=quota_ok)
    
    # 4. Cache result
    if user_id:
        _cache_result(client, user_id, "symptom", request_hash, results)
    
    # 5. Log search
    _log_search(client, user_id, query, "symptom", results, cache_hit=False)
    
    return results


def search_ingredient(
    ingredient: str,
    query: Optional[str] = None,
    top_k: int = 8,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Search by ingredient with optional query refinement.
    
    Flow:
    1. Check request_dedupe cache
    2. Filter by ingredient (exact match)
    3. Optionally rerank by query similarity
    4. Return efficacy/indication info
    
    Args:
        ingredient: Ingredient name to search (e.g., "인삼", "생강")
        query: Optional natural language query for reranking
        top_k: Maximum number of results
        user_id: Optional user ID for personalization
    
    Returns:
        List of result dicts with standard format
    """
    client = get_supabase_client()
    combined_query = f"{ingredient} {query}" if query else ingredient
    request_hash = compute_request_hash("ingredient", combined_query, ingredient, top_k)
    
    # 1. Check cache
    cached = _get_cached_result(client, user_id, request_hash)
    if cached is not None:
        _log_search(client, user_id, combined_query, "ingredient", cached, cache_hit=True)
        return cached
    
    # 2. Perform search
    results = _search_by_ingredient(client, ingredient, query, top_k)
    
    # 3. Cache result
    if user_id:
        _cache_result(client, user_id, "ingredient", request_hash, results)
    
    # 4. Log search
    _log_search(client, user_id, combined_query, "ingredient", results, cache_hit=False)
    
    return results


# =============================================================================
# Internal helper functions
# =============================================================================

def _search_by_symptom_keyword(
    client,
    query: str,
    top_k: int,
    use_ai: bool = True
) -> List[Dict[str, Any]]:
    """
    Keyword-based symptom search (MVP implementation).
    Searches modern_disease, indication, disease_read fields.
    """
    results = []
    
    try:
        # Search in traditional_foods
        # Use ilike for case-insensitive partial match
        response = client.table("traditional_foods").select(
            "id, rep_name, trad_name, modern_disease, indication, "
            "ingredients, prescription_modern, food_type"
        ).or_(
            f"modern_disease.ilike.%{query}%,"
            f"indication.ilike.%{query}%,"
            f"disease_read.ilike.%{query}%,"
            f"disease_alias_read.ilike.%{query}%"
        ).limit(top_k * 2).execute()  # Fetch more for deduplication
        
        seen_titles = set()
        for row in response.data:
            title = row.get("rep_name") or row.get("trad_name") or row.get("prescription_modern")
            if not title or title in seen_titles:
                continue
            seen_titles.add(title)
            
            # Determine type
            food_type = row.get("food_type", "")
            is_food = bool(food_type and food_type.strip())
            
            # Parse ingredients
            ingredients_raw = row.get("ingredients") or ""
            ingredients = [i.strip() for i in ingredients_raw.split(",") if i.strip()][:5]
            
            results.append({
                "type": TYPE_FOOD if is_food else TYPE_PRESCRIPTION,
                "title": title,
                "summary": row.get("indication") or row.get("modern_disease") or "",
                "ingredients": ingredients,
                "source_id": row.get("id"),
                "score": 1.0  # MVP: No scoring yet
            })
            
            if len(results) >= top_k:
                break
                
    except Exception as e:
        print(f"Search error: {e}")
    
    return results


def _search_by_ingredient(
    client,
    ingredient: str,
    query: Optional[str],
    top_k: int
) -> List[Dict[str, Any]]:
    """
    Search by ingredient (exact/partial match).
    """
    results = []
    
    try:
        # Search in traditional_foods by ingredients field
        response = client.table("traditional_foods").select(
            "id, rep_name, trad_name, modern_disease, indication, "
            "ingredients, prescription_modern, food_type"
        ).ilike("ingredients", f"%{ingredient}%").limit(top_k * 2).execute()
        
        seen_titles = set()
        for row in response.data:
            title = row.get("rep_name") or row.get("trad_name") or row.get("prescription_modern")
            if not title or title in seen_titles:
                continue
            seen_titles.add(title)
            
            food_type = row.get("food_type", "")
            is_food = bool(food_type and food_type.strip())
            
            ingredients_raw = row.get("ingredients") or ""
            ingredients = [i.strip() for i in ingredients_raw.split(",") if i.strip()][:5]
            
            results.append({
                "type": TYPE_FOOD if is_food else TYPE_PRESCRIPTION,
                "title": title,
                "summary": row.get("indication") or row.get("modern_disease") or "",
                "ingredients": ingredients,
                "source_id": row.get("id"),
                "score": 1.0
            })
            
            if len(results) >= top_k:
                break
                
    except Exception as e:
        print(f"Search error: {e}")
    
    return results


def _get_cached_result(
    client,
    user_id: Optional[str],
    request_hash: str
) -> Optional[List[Dict]]:
    """Check user_request_dedupe for cached result."""
    if not user_id:
        return None
    
    try:
        now = datetime.now(timezone.utc).isoformat()
        response = client.table("user_request_dedupe").select(
            "result"
        ).eq("user_id", user_id).eq("request_hash", request_hash).gt(
            "expires_at", now
        ).limit(1).execute()
        
        if response.data and response.data[0].get("result"):
            return response.data[0]["result"]
    except Exception as e:
        print(f"Cache lookup error: {e}")
    
    return None


def _cache_result(
    client,
    user_id: str,
    request_type: str,
    request_hash: str,
    result: List[Dict]
):
    """Store result in user_request_dedupe cache."""
    try:
        expires_at = (datetime.now(timezone.utc) + timedelta(hours=CACHE_TTL_HOURS)).isoformat()
        
        # Use service client if available for upsert
        service_client = get_service_client()
        target_client = service_client or client
        
        target_client.table("user_request_dedupe").upsert({
            "user_id": user_id,
            "request_type": request_type,
            "request_hash": request_hash,
            "result": result,
            "expires_at": expires_at
        }, on_conflict="user_id,request_hash").execute()
    except Exception as e:
        print(f"Cache write error: {e}")


def _check_quota(client, user_id: str) -> bool:
    """
    Check if user has remaining AI quota.
    Returns True if quota OK, False if exceeded (degrade mode).
    """
    if not user_id:
        return True
    
    try:
        month = datetime.now().strftime("%Y%m")
        response = client.table("user_quota_monthly").select(
            "ai_requests_limit, ai_requests_used"
        ).eq("user_id", user_id).eq("month_yyyymm", month).limit(1).execute()
        
        if not response.data:
            return True  # No quota record = unlimited
        
        quota = response.data[0]
        limit = quota.get("ai_requests_limit", 100)
        used = quota.get("ai_requests_used", 0)
        
        return used < limit
    except Exception as e:
        print(f"Quota check error: {e}")
        return True  # Fail open


def _log_search(
    client,
    user_id: Optional[str],
    query: str,
    query_type: str,
    results: List[Dict],
    cache_hit: bool
):
    """Log search to search_logs table (placeholder)."""
    # TODO: Implement search logging
    # This is a placeholder for future implementation
    pass


def _increment_quota(client, user_id: str):
    """Increment AI request count in quota table (placeholder)."""
    # TODO: Implement quota increment
    pass
