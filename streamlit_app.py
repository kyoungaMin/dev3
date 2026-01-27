"""
babiyagida (밥이약이다) - Streamlit MVP
Food as Medicine Platform based on Donguibogam

Main entry point for the Streamlit application.
"""
import streamlit as st
from typing import Optional

# Import services
from streamlit_modules.services.supabase_client import get_supabase_client, check_connection
from streamlit_modules.services.search_service import search_symptom, search_ingredient
from streamlit_modules.services.bookmark_service import (
    add_bookmark, remove_bookmark_by_target, get_bookmarks, get_bookmark_ids
)

# Import UI utilities
from streamlit_modules.utils.ui import (
    render_result_cards, render_loading, render_error, render_empty,
    render_success, render_warning, render_bookmark_card, apply_custom_css
)


# =============================================================================
# Page Configuration
# =============================================================================
st.set_page_config(
    page_title="밥이약이다 | babiyagida",
    page_icon="🍚",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Apply custom CSS
apply_custom_css()


# =============================================================================
# Session State Initialization
# =============================================================================
def init_session_state():
    """Initialize session state variables."""
    if "user_id" not in st.session_state:
        st.session_state.user_id = None
    if "search_results" not in st.session_state:
        st.session_state.search_results = []
    if "bookmarked_ids" not in st.session_state:
        st.session_state.bookmarked_ids = set()
    if "last_search_type" not in st.session_state:
        st.session_state.last_search_type = None


init_session_state()


# =============================================================================
# Sidebar - User Settings
# =============================================================================
def render_sidebar():
    """Render sidebar with user settings and info."""
    with st.sidebar:
        st.image("https://via.placeholder.com/150x50?text=babiyagida", width=150)
        st.title("🍚 밥이약이다")
        st.caption("약보다 음식, 치료보다 예방")
        
        st.divider()
        
        # User ID input (MVP authentication)
        st.subheader("👤 사용자 설정")
        user_id = st.text_input(
            "사용자 ID",
            value=st.session_state.user_id or "",
            placeholder="이메일 또는 ID 입력",
            help="북마크 저장을 위해 ID를 입력하세요"
        )
        
        if user_id != st.session_state.user_id:
            st.session_state.user_id = user_id if user_id else None
            # Reload bookmarks when user changes
            if st.session_state.user_id:
                st.session_state.bookmarked_ids = get_bookmark_ids(st.session_state.user_id)
            else:
                st.session_state.bookmarked_ids = set()
        
        st.divider()
        
        # Connection status
        st.subheader("🔌 연결 상태")
        if st.button("연결 테스트", use_container_width=True):
            with st.spinner("확인 중..."):
                if check_connection():
                    st.success("✅ Supabase 연결 성공")
                else:
                    st.error("❌ 연결 실패")
        
        st.divider()
        
        # Info section
        st.subheader("ℹ️ 안내")
        st.caption(
            """
            이 서비스는 동의보감의 지혜를 현대적으로 재해석한 
            정보 제공 서비스입니다.
            
            **주의:** 의료 행위를 대체하지 않습니다.
            증상이 심각한 경우 전문의와 상담하세요.
            """
        )
        
        st.divider()
        
        # Version info
        st.caption("v0.1.0 MVP | © 2026 babiyagida")


# =============================================================================
# Bookmark Handler
# =============================================================================
def handle_bookmark(target_type: str, source_id: int, title: str, is_bookmarked: bool):
    """Handle bookmark add/remove action."""
    if not st.session_state.user_id:
        st.warning("⚠️ 북마크 저장을 위해 사용자 ID를 입력해주세요.")
        return
    
    if is_bookmarked:
        # Remove bookmark
        result = remove_bookmark_by_target(
            st.session_state.user_id, target_type, source_id
        )
        if result["success"]:
            st.session_state.bookmarked_ids.discard((target_type, source_id))
            st.success("북마크가 삭제되었습니다.")
        else:
            st.error(result["message"])
    else:
        # Add bookmark
        result = add_bookmark(
            st.session_state.user_id, target_type, source_id, title
        )
        if result["success"]:
            st.session_state.bookmarked_ids.add((target_type, source_id))
            st.success("북마크에 추가되었습니다!")
        else:
            st.error(result["message"])
    
    st.rerun()


# =============================================================================
# Tab 1: Symptom Search
# =============================================================================
def render_symptom_tab():
    """Render symptom-based search tab."""
    st.header("🩺 증상으로 추천받기")
    st.caption("증상을 입력하면 동의보감 기반의 음식/처방을 추천해드립니다.")
    
    # Search form
    col1, col2 = st.columns([4, 1])
    
    with col1:
        query = st.text_input(
            "증상 입력",
            placeholder="예: 머리가 아플 때, 소화가 안될 때, 피로할 때...",
            key="symptom_query",
            label_visibility="collapsed"
        )
    
    with col2:
        top_k = st.selectbox(
            "결과 수",
            options=[4, 8, 12, 16],
            index=1,
            key="symptom_top_k",
            label_visibility="collapsed"
        )
    
    # Search button
    if st.button("🔍 검색", key="symptom_search", type="primary", use_container_width=True):
        if not query:
            st.warning("증상을 입력해주세요.")
            return
        
        with st.spinner("검색 중..."):
            results = search_symptom(
                query=query,
                top_k=top_k,
                user_id=st.session_state.user_id
            )
            st.session_state.search_results = results
            st.session_state.last_search_type = "symptom"
    
    # Results
    if st.session_state.last_search_type == "symptom" and st.session_state.search_results:
        st.divider()
        st.subheader(f"📋 검색 결과 ({len(st.session_state.search_results)}건)")
        
        render_result_cards(
            st.session_state.search_results,
            bookmarked_ids=st.session_state.bookmarked_ids,
            on_bookmark=handle_bookmark,
            key_prefix="symptom"
        )
    elif st.session_state.last_search_type == "symptom":
        render_empty(
            "검색 결과가 없습니다.",
            "다른 증상 키워드로 검색해보세요. (예: 두통, 소화불량, 피로)"
        )


# =============================================================================
# Tab 2: Ingredient Search
# =============================================================================
def render_ingredient_tab():
    """Render ingredient-based search tab."""
    st.header("🥬 재료로 찾기")
    st.caption("재료나 음식 이름으로 효능과 적응증을 찾아보세요.")
    
    # Search form
    col1, col2, col3 = st.columns([2, 2, 1])
    
    with col1:
        ingredient = st.text_input(
            "재료/음식 입력",
            placeholder="예: 인삼, 생강, 녹두...",
            key="ingredient_input",
            label_visibility="collapsed"
        )
    
    with col2:
        additional_query = st.text_input(
            "추가 검색어 (선택)",
            placeholder="예: 피로, 감기...",
            key="ingredient_query",
            label_visibility="collapsed"
        )
    
    with col3:
        top_k = st.selectbox(
            "결과 수",
            options=[4, 8, 12, 16],
            index=1,
            key="ingredient_top_k",
            label_visibility="collapsed"
        )
    
    # Search button
    if st.button("🔍 검색", key="ingredient_search", type="primary", use_container_width=True):
        if not ingredient:
            st.warning("재료나 음식 이름을 입력해주세요.")
            return
        
        with st.spinner("검색 중..."):
            results = search_ingredient(
                ingredient=ingredient,
                query=additional_query if additional_query else None,
                top_k=top_k,
                user_id=st.session_state.user_id
            )
            st.session_state.search_results = results
            st.session_state.last_search_type = "ingredient"
    
    # Results
    if st.session_state.last_search_type == "ingredient" and st.session_state.search_results:
        st.divider()
        st.subheader(f"📋 검색 결과 ({len(st.session_state.search_results)}건)")
        
        render_result_cards(
            st.session_state.search_results,
            bookmarked_ids=st.session_state.bookmarked_ids,
            on_bookmark=handle_bookmark,
            key_prefix="ingredient"
        )
    elif st.session_state.last_search_type == "ingredient":
        render_empty(
            "검색 결과가 없습니다.",
            "다른 재료 이름으로 검색해보세요. (예: 대추, 꿀, 마늘)"
        )


# =============================================================================
# Tab 3: Bookmarks
# =============================================================================
def render_bookmarks_tab():
    """Render user bookmarks tab."""
    st.header("❤️ 내 북마크")
    
    if not st.session_state.user_id:
        st.info("북마크를 확인하려면 사이드바에서 사용자 ID를 입력해주세요.")
        return
    
    # Fetch bookmarks
    bookmarks = get_bookmarks(st.session_state.user_id)
    
    if not bookmarks:
        render_empty(
            "저장된 북마크가 없습니다.",
            "검색 결과에서 ❤️ 버튼을 눌러 북마크를 추가해보세요."
        )
        return
    
    st.caption(f"총 {len(bookmarks)}개의 북마크")
    
    # Filter options
    col1, col2 = st.columns([3, 1])
    with col2:
        filter_type = st.selectbox(
            "필터",
            options=["전체", "음식", "처방"],
            key="bookmark_filter",
            label_visibility="collapsed"
        )
    
    # Filter bookmarks
    if filter_type == "음식":
        bookmarks = [b for b in bookmarks if b.get("target_type") == "food"]
    elif filter_type == "처방":
        bookmarks = [b for b in bookmarks if b.get("target_type") == "prescription"]
    
    st.divider()
    
    # Render bookmarks
    def handle_remove(bookmark_id: int):
        result = remove_bookmark_by_target(
            st.session_state.user_id,
            next((b["target_type"] for b in bookmarks if b["id"] == bookmark_id), ""),
            next((b["target_id"] for b in bookmarks if b["id"] == bookmark_id), 0)
        )
        if result["success"]:
            st.success("삭제되었습니다.")
            st.rerun()
    
    for i, bookmark in enumerate(bookmarks):
        render_bookmark_card(
            bookmark,
            on_remove=handle_remove,
            key_prefix=f"bookmark_{i}"
        )


# =============================================================================
# Main App
# =============================================================================
def main():
    """Main application entry point."""
    # Render sidebar
    render_sidebar()
    
    # Main content area
    st.title("🍚 밥이약이다")
    st.caption("동의보감의 지혜로 건강한 식탁을 만들어보세요")
    
    # Tabs
    tab1, tab2, tab3 = st.tabs([
        "🩺 증상으로 추천",
        "🥬 재료로 찾기",
        "❤️ 내 북마크"
    ])
    
    with tab1:
        render_symptom_tab()
    
    with tab2:
        render_ingredient_tab()
    
    with tab3:
        render_bookmarks_tab()


if __name__ == "__main__":
    main()
