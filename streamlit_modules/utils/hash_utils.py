"""
Hash utilities for request deduplication.
Generates consistent hashes for caching purposes.
"""
import hashlib
import json
from typing import Optional, Any


def compute_request_hash(
    request_type: str,
    query: str,
    ingredient: Optional[str] = None,
    top_k: int = 8,
    personalization_level: int = 0
) -> str:
    """
    Compute SHA256 hash for request deduplication.
    
    Args:
        request_type: 'symptom' or 'ingredient'
        query: Search query text
        ingredient: Ingredient filter (optional)
        top_k: Number of results
        personalization_level: User's personalization setting
    
    Returns:
        64-character hex string (SHA256)
    """
    # Normalize inputs
    normalized = {
        "type": request_type.lower().strip(),
        "query": query.lower().strip(),
        "ingredient": (ingredient or "").lower().strip(),
        "top_k": top_k,
        "personalization": personalization_level
    }
    
    # Create deterministic JSON string
    payload = json.dumps(normalized, sort_keys=True, ensure_ascii=False)
    
    # Compute hash
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def compute_content_hash(content: str) -> str:
    """
    Compute SHA256 hash for content (embedding cache).
    
    Args:
        content: Text content to hash
    
    Returns:
        64-character hex string (SHA256)
    """
    normalized = content.lower().strip()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()
