import { CharacterCategory } from "./category";

export interface CharacterResponse {
  categories: CharacterCategory[];
  characters: Character[];
  has_more: boolean;
  name: string;
  page: number;
  total: number;
}

export interface Character {
  __v?: number;
  _id: string;
  photos?: Photo[];
  age?: number;
  avatar?: string;
  bio?: string;
  chat_count?: number;
  cover: string;
  createdAt: string;
  gender: string;
  greeting?: string;
  name: string;
  personality?: string[];
  role_play?: RolePlay[];
  sku?: string;
  updatedAt: string;
  user_role: UserRole;
  uuid: string;
}

export interface Photo {
  blur: string;
  small: string;
  large: string;
  sku: string;
}

export interface RolePlay {
  __v?: number;
  _id: string;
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
}

export interface UserRole {
  gender?: string;
  name?: string;
  persona?: string;
}