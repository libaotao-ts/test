import { Character } from "./character"

export interface HomeCharacterCategoryResponse {
  category: CharacterCategory[];
  characters: Character[];
  has_more: boolean;
  name: string;
  page: number;
  total: number;
}

export interface OtherCharacterCategoryResponse {
  characters: Character[];
  has_more: boolean;
  page: number;
  total: number;
}

// 角色分类
export interface CharacterCategory {
  name: string;
}
