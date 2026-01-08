import { configureStore, createSlice } from '@reduxjs/toolkit';

// 搜索历史 Slice
const searchHistorySlice = createSlice({
  name: 'searchHistory',
  initialState: {
    history: JSON.parse(localStorage.getItem('searchHistory')) || [],
    searchResults: [],
  },
  reducers: {
    // 添加搜索历史
    addHistory: (state, action) => {
      const { query, results } = action.payload;
      
      // 移除重复的搜索词
      state.history = state.history.filter(item => item.query !== query);
      
      // 添加到最前面
      state.history.unshift({
        query,
        time: new Date().toLocaleTimeString(),
        count: results?.length || 0
      });
      
      // 保持最多10条记录
      if (state.history.length > 10) {
        state.history = state.history.slice(0, 10);
      }
      
      // 保存到 localStorage
      localStorage.setItem('searchHistory', JSON.stringify(state.history));
    },
    
    // 删除单条历史记录
    removeHistory: (state, action) => {
      state.history.splice(action.payload, 1);
      localStorage.setItem('searchHistory', JSON.stringify(state.history));
    },
    
    // 清空历史记录
    clearHistory: (state) => {
      state.history = [];
      localStorage.removeItem('searchHistory');
    },
    
    // 设置搜索结果
    setResults: (state, action) => {
      state.searchResults = action.payload;
    }
  }
});

export const { addHistory, removeHistory, clearHistory, setResults } = searchHistorySlice.actions;

// 创建 Store
export const store = configureStore({
  reducer: {
    search: searchHistorySlice.reducer,
  },
});