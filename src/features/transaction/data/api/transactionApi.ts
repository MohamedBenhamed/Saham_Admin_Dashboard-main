// Transaction API service
export interface Transaction {
  idTransaction: number
  typeTransaction: 'Buy' | 'Sell'
  countShares: number
  totalShares: number
  sellPricePerShare: number
  backEndInsertDate: string
  frontInsertDate: string
  investmentsId: number
  investmentsTitle: string
  propertyId: number
  propertyTitle: string
  propertyPrice: number
  apUsName: string
}

const API_BASE_URL = 'http://161.97.100.109:7001/api'

export const transactionApi = {
  // Get all transactions
  async getAllTransactions(): Promise<Transaction[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/LogTransaction/GetLogTransaction`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Raw transaction API data:', data)
      
      return data
    } catch (error) {
      console.error('Error fetching transactions:', error)
      throw new Error('Failed to fetch transactions')
    }
  }
}
