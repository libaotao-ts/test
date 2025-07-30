import { CharacterCategory } from "./category"

export interface CharacterResponse {
  categories: CharacterCategory[];
  characters: Character[];
  has_more: boolean;
  name: string;
  page: number;
  total: number;
}

export interface Character {
  age?: number;
  avatar?: string;
  bio: string;
  category?: string;
  chat_count: number;
  cover: string;
  createdAt: string;
  description?: string;
  gender: string;
  greeting: string;
  isMini?: false;
  is_premium?: boolean;
  name: string;
  personality: string[];
  photos: Photo[];
  role_play?: RolePlay[];
  sku: string;
  updatedAt?: string;
  user_role: UserRole;
  uuid: string;
  __v?: number;
  _id: string;
}

export interface MiniCharacter {
  sku: string;
  uuid: string;
  isMini: true;
}

export interface Photo {
  blur: string;
  small: string;
  large: string;
  sku: string;
}

export interface RolePlay {
  age?: number;
  bio?: string;
  cover: string;
  createdAt: string;
  gender: string;
  greeting?: string;
  parent_uuid: string;
  personality?: string[];
  photos?: Photo[];
  sku?: string;
  theme?: string;
  updatedAt: string;
  uuid: string;
  __v?: number;
  _id: string;
}

export interface UserRole {
  name?: string;
  gender?: string;
  persona?: string;
}
