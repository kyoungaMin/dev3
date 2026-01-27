"""
UI Utilities for Streamlit MVP
- Result card rendering
- Loading/Error/Empty state components
- Consistent styling
"""
import streamlit as st
from typing import Dict, Any, List, Optional, Callable


# Color scheme
COLORS = {
    "food": "#4CAF50",       # Green for food
    "prescription": "#2196F3",  # Blue for prescription
    "primary": "#FF6B6B",    # Coral for primary actions
    "secondary": "#6C757D",  # Gray for secondary
    "success": "#28A745",
    "error": "#DC3545",
    "warning": "#FFC107",
}

# Type labels
TYPE_LABELS = {
    "food": "🍽️ 음식",
    "prescription": "💊 처방",
}


def render_result_card(
    result: Dict[str, Any],
    is_bookmarked: bool = False,
    on_bookmark: Optional[Callable] = None,
    key_prefix: str = ""
) -> None:
    """
    Render a search result card.
    
    Args:
        result: Result dict with type, title, summary, ingredients, source_id, score
        is_bookmarked: Whether item is already bookmarked
        on_bookmark: Callback function for bookmark action
        key_prefix: Unique key prefix for Streamlit components
    """
    result_type = result.get("type", "prescription")
    title = result.get("title", "제목 없음")
    summary = result.get("summary", "")
    ingredients = result.get("ingredients", [])
    source_id = result.get("source_id")
    score = result.get("score", 0)
    
    # Card styling based on type
    type_color = COLORS.get(result_type, COLORS["secondary"])
    type_label = TYPE_LABELS.get(result_type, "📋 기타")
    
    # Create card container
    with st.container():
        # Card with border
        st.markdown(
            f"""
            <div style="
                border: 1px solid {type_color}40;
                border-left: 4px solid {type_color};
                border-radius: 8px;
                padding: 16px;
                margin-bottom: 12px;
                background: white;
            ">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <span style="
                            background: {type_color}20;
                            color: {type_color};
                            padding: 2px 8px;
                            border-radius: 4px;
                            font-size: 12px;
                            font-weight: 500;
                        ">{type_label}</span>
                    </div>
                </div>
                <h3 style="margin: 8px 0; color: #333;">{title}</h3>
                <p style="color: #666; font-size: 14px; margin-bottom: 8px;">{summary[:200]}{'...' if len(summary) > 200 else ''}</p>
            </div>
            """,
            unsafe_allow_html=True
        )
        
        # Ingredients tags (if any)
        if ingredients:
            cols = st.columns([4, 1])
            with cols[0]:
                ingredient_tags = " ".join([f"`{ing}`" for ing in ingredients[:5]])
                st.markdown(f"**재료:** {ingredient_tags}")
        
        # Bookmark button
        if on_bookmark and source_id:
            cols = st.columns([4, 1])
            with cols[1]:
                btn_label = "❤️ 저장됨" if is_bookmarked else "🤍 북마크"
                btn_type = "secondary" if is_bookmarked else "primary"
                
                if st.button(
                    btn_label,
                    key=f"{key_prefix}_bookmark_{source_id}",
                    type=btn_type,
                    use_container_width=True
                ):
                    on_bookmark(result_type, source_id, title, is_bookmarked)
        
        st.divider()


def render_result_cards(
    results: List[Dict[str, Any]],
    bookmarked_ids: set = None,
    on_bookmark: Optional[Callable] = None,
    key_prefix: str = "result"
) -> None:
    """
    Render multiple result cards.
    
    Args:
        results: List of result dicts
        bookmarked_ids: Set of (type, id) tuples that are bookmarked
        on_bookmark: Callback for bookmark action
        key_prefix: Unique key prefix
    """
    if bookmarked_ids is None:
        bookmarked_ids = set()
    
    for i, result in enumerate(results):
        is_bookmarked = (result.get("type"), result.get("source_id")) in bookmarked_ids
        render_result_card(
            result,
            is_bookmarked=is_bookmarked,
            on_bookmark=on_bookmark,
            key_prefix=f"{key_prefix}_{i}"
        )


def render_loading(message: str = "검색 중...") -> None:
    """Render loading spinner with message."""
    with st.spinner(message):
        st.empty()


def render_error(message: str, details: Optional[str] = None) -> None:
    """Render error message."""
    st.error(f"❌ {message}")
    if details:
        with st.expander("상세 정보"):
            st.code(details)


def render_empty(
    message: str = "검색 결과가 없습니다.",
    suggestion: Optional[str] = None
) -> None:
    """Render empty state message."""
    st.info(f"🔍 {message}")
    if suggestion:
        st.caption(suggestion)


def render_success(message: str) -> None:
    """Render success message (toast-like)."""
    st.success(f"✅ {message}")


def render_warning(message: str) -> None:
    """Render warning message."""
    st.warning(f"⚠️ {message}")


def render_bookmark_card(
    bookmark: Dict[str, Any],
    on_remove: Optional[Callable] = None,
    key_prefix: str = ""
) -> None:
    """
    Render a bookmark card (simplified version).
    
    Args:
        bookmark: Bookmark dict with id, target_type, target_id, target_text, note
        on_remove: Callback for remove action
        key_prefix: Unique key prefix
    """
    target_type = bookmark.get("target_type", "prescription")
    title = bookmark.get("target_text", "제목 없음")
    note = bookmark.get("note", "")
    bookmark_id = bookmark.get("id")
    created_at = bookmark.get("created_at", "")
    
    type_color = COLORS.get(target_type, COLORS["secondary"])
    type_label = TYPE_LABELS.get(target_type, "📋 기타")
    
    with st.container():
        cols = st.columns([5, 1])
        
        with cols[0]:
            st.markdown(
                f"""
                <div style="
                    border-left: 3px solid {type_color};
                    padding-left: 12px;
                    margin-bottom: 8px;
                ">
                    <span style="font-size: 12px; color: {type_color};">{type_label}</span>
                    <h4 style="margin: 4px 0;">{title}</h4>
                    {f'<p style="color: #888; font-size: 13px;">{note}</p>' if note else ''}
                </div>
                """,
                unsafe_allow_html=True
            )
        
        with cols[1]:
            if on_remove and bookmark_id:
                if st.button(
                    "🗑️",
                    key=f"{key_prefix}_remove_{bookmark_id}",
                    help="북마크 삭제"
                ):
                    on_remove(bookmark_id)
        
        st.divider()


def apply_custom_css() -> None:
    """Apply custom CSS for better styling."""
    st.markdown(
        """
        <style>
        /* Card hover effect */
        .stContainer > div {
            transition: transform 0.2s ease;
        }
        .stContainer > div:hover {
            transform: translateY(-2px);
        }
        
        /* Button styling */
        .stButton > button {
            border-radius: 8px;
            font-weight: 500;
        }
        
        /* Tab styling */
        .stTabs [data-baseweb="tab-list"] {
            gap: 8px;
        }
        .stTabs [data-baseweb="tab"] {
            border-radius: 8px 8px 0 0;
            padding: 10px 20px;
        }
        
        /* Input styling */
        .stTextInput > div > div > input {
            border-radius: 8px;
        }
        
        /* Slider styling */
        .stSlider > div > div > div {
            background: linear-gradient(90deg, #FF6B6B, #4ECDC4);
        }
        
        /* Hide Streamlit branding */
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        </style>
        """,
        unsafe_allow_html=True
    )
