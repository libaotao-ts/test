export interface OnlyPaySetmeal {
  name: string
  category: string
  sku: string
  url: string
  unitPrice: number
  quantity: number
}

export interface OnlyPayParams {
  priceStr: string
  frontEndCallbackPathname: string
  backEndCallbackPathname: string
  setmeal: OnlyPaySetmeal
}