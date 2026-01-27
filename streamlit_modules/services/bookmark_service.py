"""
Bookmark Service for babiyagida MVP
- Add/remove bookmarks
- List user bookmarks
- Reduces repeated searches for same items
"""
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

from .supabase_client import get_supabase_client


def add_bookmark(
    user_id: str,
    target_type: str,
    target_id: int,
    target_text: str,
    note: Optional[str] = None
) -> Dict[str, Any]:
    """
    Add a bookmark for user.
    
    Args:
        user_id: User ID
        target_type: 'food' or 'prescription'
        target_id: Source ID (traditional_foods.id)
        target_text: Display text (title)
        note: Optional user note
    
    Returns:
        {"success": bool, "message": str, "bookmark_id": int|None}
    """
    client = get_supabase_client()
    
    try:
        # Check if already bookmarked
        existing = client.table("user_bookmarks").select("id").eq(
            "user_id", user_id
        ).eq("target_id", target_id).eq("target_type", target_type).limit(1).execute()
        
        if existing.data:
            return {
                "success": False,
                "message": "이미 북마크되어 있습니다.",
                "bookmark_id": existing.data[0]["id"]
            }
        
        # Insert new bookmark
        result = client.table("user_bookmarks").insert({
            "user_id": user_id,
            "target_type": target_type,
            "target_id": target_id,
            "target_text": target_text,
            "note": note
        }).execute()
        
        if result.data:
            return {
                "success": True,
                "message": "북마크에 추가되었습니다.",
                "bookmark_id": result.data[0]["id"]
            }
        else:
            return {
                "success": False,
                "message": "북마크 추가에 실패했습니다.",
                "bookmark_id": None
            }
            
    except Exception as e:
        return {
            "success": False,
            "message": f"오류가 발생했습니다: {str(e)}",
            "bookmark_id": None
        }


def remove_bookmark(user_id: str, bookmark_id: int) -> Dict[str, Any]:
    """
    Remove a bookmark.
    
    Args:
        user_id: User ID
        bookmark_id: Bookmark ID to remove
    
    Returns:
        {"success": bool, "message": str}
    """
    client = get_supabase_client()
    
    try:
        # Delete bookmark (RLS ensures user can only delete their own)
        result = client.table("user_bookmarks").delete().eq(
            "id", bookmark_id
        ).eq("user_id", user_id).execute()
        
        return {
            "success": True,
            "message": "북마크가 삭제되었습니다."
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"오류가 발생했습니다: {str(e)}"
        }


def remove_bookmark_by_target(
    user_id: str,
    target_type: str,
    target_id: int
) -> Dict[str, Any]:
    """
    Remove bookmark by target info.
    
    Args:
        user_id: User ID
        target_type: 'food' or 'prescription'
        target_id: Source ID
    
    Returns:
        {"success": bool, "message": str}
    """
    client = get_supabase_client()
    
    try:
        result = client.table("user_bookmarks").delete().eq(
            "user_id", user_id
        ).eq("target_type", target_type).eq("target_id", target_id).execute()
        
        return {
            "success": True,
            "message": "북마크가 삭제되었습니다."
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"오류가 발생했습니다: {str(e)}"
        }


def get_bookmarks(
    user_id: str,
    target_type: Optional[str] = None,
    limit: int = 50
) -> List[Dict[str, Any]]:
    """
    Get user's bookmarks.
    
    Args:
        user_id: User ID
        target_type: Optional filter ('food' or 'prescription')
        limit: Maximum number of results
    
    Returns:
        List of bookmark dicts
    """
    client = get_supabase_client()
    
    try:
        query = client.table("user_bookmarks").select(
            "id, target_type, target_id, target_text, note, created_at"
        ).eq("user_id", user_id).order("created_at", desc=True).limit(limit)
        
        if target_type:
            query = query.eq("target_type", target_type)
        
        result = query.execute()
        return result.data or []
        
    except Exception as e:
        print(f"Bookmark fetch error: {e}")
        return []


def is_bookmarked(user_id: str, target_type: str, target_id: int) -> bool:
    """
    Check if item is bookmarked by user.
    
    Args:
        user_id: User ID
        target_type: 'food' or 'prescription'
        target_id: Source ID
    
    Returns:
        True if bookmarked, False otherwise
    """
    client = get_supabase_client()
    
    try:
        result = client.table("user_bookmarks").select("id").eq(
            "user_id", user_id
        ).eq("target_type", target_type).eq("target_id", target_id).limit(1).execute()
        
        return bool(result.data)
        
    except Exception as e:
        print(f"Bookmark check error: {e}")
        return False


def get_bookmark_ids(user_id: str) -> set:
    """
    Get set of bookmarked (target_type, target_id) tuples for quick lookup.
    
    Args:
        user_id: User ID
    
    Returns:
        Set of (target_type, target_id) tuples
    """
    client = get_supabase_client()
    
    try:
        result = client.table("user_bookmarks").select(
            "target_type, target_id"
        ).eq("user_id", user_id).execute()
        
        return {(row["target_type"], row["target_id"]) for row in (result.data or [])}
        
    except Exception as e:
        print(f"Bookmark IDs fetch error: {e}")
        return set()
