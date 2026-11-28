export type Product = {
  id: string 
  name: string
  category: string
  quantity: number
  expiry: string
  price: number
  bgColor: string
  strokeColor: string
}

export type Screen = 'estoque' | 'vendas' | 'agenda' | 'tarefas' | 'relatorios' | 'novo_produto' | 'ajustes' | 'conta' 
