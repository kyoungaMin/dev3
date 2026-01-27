"""
Supabase Client for Streamlit MVP
- Singleton pattern for connection reuse
- Environment variable based configuration
"""
import os
from pathlib import Path
from typing import Optional
from functools import lru_cache

from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables from multiple possible locations
def _load_env():
    """Try to load .env from project root or current directory."""
    # Try project root (where streamlit_app.py is)
    root_env = Path(__file__).parent.parent.parent / ".env"
    if root_env.exists():
        load_dotenv(root_env)
        return
    
    # Try .env.local for Next.js compatibility
    root_env_local = Path(__file__).parent.parent.parent / ".env.local"
    if root_env_local.exists():
        load_dotenv(root_env_local)
        return
    
    # Fallback to default behavior
    load_dotenv()

_load_env()


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
    """
    Get Supabase client (singleton).
    Uses SUPABASE_URL and SUPABASE_ANON_KEY from environment.
    """
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_ANON_KEY")
    
    if not url or not key:
        raise ValueError(
            "Missing Supabase credentials. "
            "Set SUPABASE_URL and SUPABASE_ANON_KEY in .env file."
        )
    
    return create_client(url, key)


def get_service_client() -> Optional[Client]:
    """
    Get Supabase client with service role key (for server-side operations).
    Returns None if service role key is not set.
    """
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    
    if not url or not key:
        return None
    
    return create_client(url, key)


def check_connection() -> bool:
    """Test Supabase connection."""
    try:
        client = get_supabase_client()
        # Simple query to test connection
        client.table("foods_master").select("id").limit(1).execute()
        return True
    except Exception as e:
        print(f"Connection error: {e}")
        return False
