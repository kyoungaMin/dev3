// Mock data for babiyagida UI prototype

export interface Food {
  id: number;
  name: string;
  summary: string;
  indication: string;
  ingredients: string[];
  image?: string;
  category?: string; // Add category field
}

export interface Video {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  duration: string;
  url: string;
}

export interface Ingredient {
  id: number;
  name: string;
  benefits: string[];
  cautions: string[];
  originText: string;
  image?: string;
}

export interface Product {
  id: number;
  name: string;
  type: string;
  priceRange: string;
  url: string;
}

export interface SearchResult {
  symptom: string;
  foods: Food[];
  videos: Video[];
  ingredients: Ingredient[];
  products: Product[];
}

// Mock search results by symptom
export const mockSearchResults: Record<string, SearchResult> = {
  "불면": {
    symptom: "불면",
    foods: [
      {
        id: 1,
        name: "대추차",
        summary: "대추는 긴장을 완화하고 숙면에 도움을 줄 수 있어요",
        indication: "심신 안정, 불안 해소, 숙면 유도",
        ingredients: ["대추", "생강", "꿀"],
        image: "/images/jujube_tea.png",
        category: "차/음료"
      },
      {
        id: 2,
        name: "연자육죽",
        summary: "연자육은 마음을 편안하게 하고 잠을 잘 오게 해요",
        indication: "심장 안정, 불면 개선, 정신 안정",
        ingredients: ["연자육", "쌀", "대추"],
        image: "/images/lotus_seed_porridge.png",
        category: "죽/식사"
      },
      {
        id: 3,
        name: "산조인차",
        summary: "산조인은 예로부터 불면증에 사용된 대표 약재예요",
        indication: "수면 유도, 심신 안정, 식은땀 완화",
        ingredients: ["산조인", "감초"],
        image: "/images/sanjoin_tea.png",
        category: "차/음료"
      }
    ],
    videos: [
      {
        id: "v1",
        title: "불면증에 좋은 음식 5가지 | 잠 잘 오는 음식",
        channel: "건강TV",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=불면증+음식",
        duration: "8:24",
        url: "https://youtube.com"
      },
      {
        id: "v2",
        title: "대추차 만들기 | 숙면에 도움되는 차",
        channel: "약선요리",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=대추차+만들기",
        duration: "5:12",
        url: "https://youtube.com"
      },
      {
        id: "v3",
        title: "잠이 안 올 때 먹으면 좋은 것들",
        channel: "한의사김약사",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=숙면+팁",
        duration: "12:08",
        url: "https://youtube.com"
      }
    ],
    ingredients: [
      {
        id: 1,
        name: "대추",
        benefits: [
          "심신을 안정시키고 긴장을 완화해요",
          "혈액 순환을 돕고 체력을 보충해요",
          "소화를 돕고 식욕을 증진시켜요"
        ],
        cautions: [
          "당뇨가 있는 분은 적당량만 섭취하세요",
          "과다 섭취 시 복부 팽만감이 있을 수 있어요"
        ],
        originText: "大棗 甘平無毒 主心腹邪氣 安中養脾 助十二經 平胃氣 通九竅 補少氣少津液 身中不足 大驚 四肢重 和百藥",
        image: "/images/jujube_ingredient.png"
      },
      {
        id: 2,
        name: "산조인",
        benefits: [
          "마음을 안정시키고 수면을 유도해요",
          "식은땀을 멎게 하고 진액을 보충해요",
          "간 기능을 돕고 혈을 보충해요"
        ],
        cautions: [
          "실열이 있는 경우 주의가 필요해요",
          "임산부는 복용 전 전문가와 상담하세요"
        ],
        originText: "酸棗仁 甘酸平無毒 主心腹寒熱 邪結氣聚 四肢酸疼 濕痺 煩不得眠"
      },
      {
        id: 3,
        name: "연자육",
        benefits: [
          "심장을 안정시키고 정신을 맑게 해요",
          "비장을 튼튼하게 하고 설사를 멎게 해요",
          "신장을 보하고 정기를 보충해요"
        ],
        cautions: [
          "변비가 있는 분은 주의하세요",
          "소화력이 약한 분은 적게 드세요"
        ],
        originText: "蓮子 甘平澀無毒 主補中養神 益氣力 除百疾 久服輕身耐老 不飢延年"
      }
    ],
    products: [
      {
        id: 1,
        name: "유기농 대추 1kg",
        type: "원물",
        priceRange: "15,000~25,000원",
        url: "https://example.com"
      },
      {
        id: 2,
        name: "산조인차 티백 30개입",
        type: "차",
        priceRange: "12,000~18,000원",
        url: "https://example.com"
      },
      {
        id: 3,
        name: "연자육 환 120정",
        type: "환",
        priceRange: "25,000~35,000원",
        url: "https://example.com"
      }
    ]
  },
  "피로": {
    symptom: "피로",
    foods: [
      {
        id: 4,
        name: "인삼차",
        summary: "인삼은 기력을 보충하고 피로 회복에 탁월해요",
        indication: "기력 보충, 면역력 강화, 피로 회복",
        ingredients: ["인삼", "대추", "꿀"],
        category: "차/음료"
      },
      {
        id: 5,
        name: "황기삼계탕",
        summary: "황기와 닭고기가 체력을 회복시켜줘요",
        indication: "원기 회복, 체력 증진, 기혈 보충",
        ingredients: ["황기", "닭", "인삼", "대추"],
        category: "죽/식사"
      },
      {
        id: 6,
        name: "구기자차",
        summary: "구기자는 눈의 피로와 전신 피로에 좋아요",
        indication: "간 보호, 시력 보호, 피로 해소",
        ingredients: ["구기자", "국화"],
        category: "차/음료"
      }
    ],
    videos: [
      {
        id: "v4",
        title: "만성피로 탈출! 피로에 좋은 음식 베스트",
        channel: "건강백과",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=피로회복+음식",
        duration: "10:35",
        url: "https://youtube.com"
      },
      {
        id: "v5",
        title: "인삼차 제대로 끓이는 법",
        channel: "약선요리",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=인삼차+만들기",
        duration: "7:22",
        url: "https://youtube.com"
      },
      {
        id: "v6",
        title: "피곤할 때 이것만 먹으세요",
        channel: "한의사TV",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=피로+해결",
        duration: "9:15",
        url: "https://youtube.com"
      }
    ],
    ingredients: [
      {
        id: 4,
        name: "인삼",
        benefits: [
          "원기를 보충하고 체력을 증진시켜요",
          "면역력을 높이고 스트레스에 대한 저항력을 키워요",
          "정신을 맑게 하고 집중력을 높여요"
        ],
        cautions: [
          "고혈압이 있는 분은 주의가 필요해요",
          "열이 많은 체질은 적당량만 섭취하세요",
          "카페인과 함께 복용 시 주의하세요"
        ],
        originText: "人蔘 甘微寒無毒 主補五臟 安精神 定魂魄 止驚悸 除邪氣 明目 開心益智 久服輕身延年"
      },
      {
        id: 5,
        name: "황기",
        benefits: [
          "기운을 북돋우고 땀을 조절해요",
          "면역력을 강화하고 상처 회복을 도와요",
          "부종을 완화하고 소변을 원활하게 해요"
        ],
        cautions: [
          "감기 초기에는 복용을 피하세요",
          "음허 체질은 주의가 필요해요"
        ],
        originText: "黃芪 甘微溫無毒 主癰疽久敗瘡 排膿止痛 大風癩疾 五痔 鼠瘻 補虛 小兒百病"
      }
    ],
    products: [
      {
        id: 4,
        name: "6년근 홍삼정 240g",
        type: "진액",
        priceRange: "50,000~80,000원",
        url: "https://example.com"
      },
      {
        id: 5,
        name: "황기 슬라이스 300g",
        type: "원물",
        priceRange: "15,000~22,000원",
        url: "https://example.com"
      }
    ]
  },
  "소화불량": {
    symptom: "소화불량",
    foods: [
      {
        id: 7,
        name: "생강차",
        summary: "생강은 속을 따뜻하게 하고 소화를 도와요",
        indication: "소화 촉진, 구역질 완화, 속 쓰림 해소",
        ingredients: ["생강", "꿀", "대추"],
        category: "차/음료"
      },
      {
        id: 8,
        name: "무국",
        summary: "무는 소화효소가 풍부해 소화를 촉진해요",
        indication: "소화 촉진, 가래 해소, 해독 작용",
        ingredients: ["무", "다시마", "파"],
        category: "죽/식사"
      }
    ],
    videos: [
      {
        id: "v7",
        title: "소화 안 될 때 먹으면 좋은 음식",
        channel: "건강TV",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=소화+음식",
        duration: "6:48",
        url: "https://youtube.com"
      },
      {
        id: "v8",
        title: "생강차의 놀라운 효능",
        channel: "약선요리",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=생강차+효능",
        duration: "8:15",
        url: "https://youtube.com"
      },
      {
        id: "v9",
        title: "위장에 좋은 음식 TOP 5",
        channel: "한의사김약사",
        thumbnail: "https://placehold.co/320x180/f0f0f0/666?text=위장+건강",
        duration: "11:22",
        url: "https://youtube.com"
      }
    ],
    ingredients: [
      {
        id: 6,
        name: "생강",
        benefits: [
          "속을 따뜻하게 하고 소화를 촉진해요",
          "구역질과 멀미를 완화해요",
          "혈액 순환을 돕고 냉증을 개선해요"
        ],
        cautions: [
          "위염이나 위궤양이 있는 분은 주의하세요",
          "열이 많은 분은 적당량만 섭취하세요"
        ],
        originText: "生薑 辛微溫無毒 主傷寒頭痛鼻塞 咳逆上氣 止嘔吐 去痰下氣"
      }
    ],
    products: [
      {
        id: 6,
        name: "유기농 생강 500g",
        type: "원물",
        priceRange: "8,000~12,000원",
        url: "https://example.com"
      },
      {
        id: 7,
        name: "생강청 500ml",
        type: "청",
        priceRange: "15,000~20,000원",
        url: "https://example.com"
      }
    ]
  }
};

// Search function
export function searchBySymptom(query: string): SearchResult | null {
  const normalizedQuery = query.toLowerCase().trim();

  // Check for keyword matches
  for (const [key, result] of Object.entries(mockSearchResults)) {
    if (normalizedQuery.includes(key) || key.includes(normalizedQuery)) {
      return result;
    }
  }

  // Check partial matches
  if (normalizedQuery.includes("잠") || normalizedQuery.includes("수면")) {
    return mockSearchResults["불면"];
  }
  if (normalizedQuery.includes("피곤") || normalizedQuery.includes("기운")) {
    return mockSearchResults["피로"];
  }
  if (normalizedQuery.includes("소화") || normalizedQuery.includes("체") || normalizedQuery.includes("위장")) {
    return mockSearchResults["소화불량"];
  }

  return null;
}

export const popularIngredients = ["대추", "산조인", "연자육", "인삼", "황기", "생강"];

export function searchByIngredient(ingredientName: string): SearchResult | null {
  // 1. Find Ingredient Detail
  let foundIngredient: Ingredient | undefined;

  // Search across all symptom datasets to find the ingredient definition
  for (const result of Object.values(mockSearchResults)) {
    const found = result.ingredients.find(i => i.name === ingredientName);
    if (found) {
      foundIngredient = found;
      break;
    }
  }

  if (!foundIngredient) return null;

  // 2. Find Foods containing this ingredient
  const relatedFoods: Food[] = [];
  for (const result of Object.values(mockSearchResults)) {
    const foods = result.foods.filter(f => f.ingredients.includes(ingredientName));
    relatedFoods.push(...foods);
  }

  // 3. Find Products for this ingredient
  const relatedProducts: Product[] = [];
  for (const result of Object.values(mockSearchResults)) {
    const products = result.products.filter(p => p.name.includes(ingredientName));
    relatedProducts.push(...products);
  }

  // 4. Find Videos (simple matches by title or just generic fallback)
  const relatedVideos: Video[] = [];
  for (const result of Object.values(mockSearchResults)) {
    // Basic match
    const videos = result.videos.filter(v => v.title.includes(ingredientName));
    relatedVideos.push(...videos);
  }

  // Deduplicate
  const uniqueFoods = Array.from(new Set(relatedFoods.map(f => f.id))).map(id => relatedFoods.find(f => f.id === id)!);
  const uniqueProducts = Array.from(new Set(relatedProducts.map(p => p.id))).map(id => relatedProducts.find(p => p.id === id)!);

  // Construct a synthetic SearchResult
  return {
    symptom: `${ingredientName} 효능 및 활용`,
    foods: uniqueFoods,
    videos: relatedVideos,
    ingredients: foundIngredient ? [foundIngredient] : [],
    products: uniqueProducts
  };
}

export function searchByFoodCategory(category: string): SearchResult | null {
  const allFoods: Food[] = [];

  // Collect all foods from all symptoms
  for (const result of Object.values(mockSearchResults)) {
    allFoods.push(...result.foods);
  }

  // Filter by category
  const filteredFoods = allFoods.filter(f => f.category === category);

  // Remove duplicates
  const uniqueFoods = Array.from(new Set(filteredFoods.map(f => f.id)))
    .map(id => filteredFoods.find(f => f.id === id)!);

  if (uniqueFoods.length === 0) return null;

  return {
    symptom: `${category} 모음`,
    foods: uniqueFoods,
    videos: [], // We could try to find relevant videos if needed
    ingredients: [],
    products: []
  };
}
