export const StorageService = {
  /**
   * 保存数据到本地存储
   * @param {string} key - 存储键名
   * @param {any} data - 要存储的数据
   */
  save(key, data) {
    try {
      const serializedData = JSON.stringify(data)
      localStorage.setItem(key, serializedData)
    } catch (error) {
      console.error('Error saving data to localStorage:', error)
    }
  },

  /**
   * 从本地存储加载数据
   * @param {string} key - 存储键名
   * @returns {any} 存储的数据，如果不存在则返回null
   */
  load(key) {
    try {
      const serializedData = localStorage.getItem(key)
      if (serializedData === null) {
        return null
      }
      return JSON.parse(serializedData)
    } catch (error) {
      console.error('Error loading data from localStorage:', error)
      return null
    }
  },

  /**
   * 从本地存储删除数据
   * @param {string} key - 存储键名
   */
  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing data from localStorage:', error)
    }
  },

  /**
   * 清空所有本地存储数据
   */
  clear() {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Error clearing localStorage:', error)
    }
  }
}