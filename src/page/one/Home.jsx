import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { addHistory, removeHistory, clearHistory, setResults } from '../../store';

export default function Home() {
  const [list, setList] = useState([]);
  const [activeList, setActiveList] = useState([]);
  const [activeKey, setActiveKey] = useState('home');
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [showAllTabs, setShowAllTabs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  
  const pageSize = 4;
  const lastItemRef = useRef(null);
  const dispatch = useDispatch();
  
  // 从 Redux 获取状态
  const { history, searchResults } = useSelector((state) => state.search);
  
  // 热门搜索词
  const hotSearches = ['动漫', '电视剧', '电影', '科技', '体育'];

  // Tab配置
  const tabs = [
    { key: 'home', label: '首页' },
    { key: 'tech', label: '动漫' },
    { key: 'ai', label: '电视剧' },
    { key: 'movie', label: '电影' },
    { key: 'edu', label: '教育' },
  ];

  // 获取视频数据
  const getList = () => {
    axios.get('http://localhost:3000/videos').then(res => {
      setList(res.data);
      const filteredList = res.data.filter(item => item.type === activeKey);
      setActiveList(filteredList.slice(0, pageSize));
      setHasMore(filteredList.length > pageSize);
    });
  };

  // Tab切换
  const handleTabChange = (key) => {
    setActiveKey(key);
    setPage(1);
    const filteredList = list.filter(item => item.type === key);
    setActiveList(filteredList.slice(0, pageSize));
    setHasMore(filteredList.length > pageSize);
  };

  // 搜索功能
  const handleSearch = (query = searchQuery) => {
    if (!query.trim()) return;
    
    const results = list.filter(item => 
      item.title.toLowerCase().includes(query.toLowerCase())
    );
    
    // 更新 Redux 状态
    dispatch(setResults(results));
    dispatch(addHistory({ query, results }));
    
    setSearchQuery(query);
    setShowHistory(false);
  };

  // 处理热门搜索
  const handleHotSearch = (hotQuery) => {
    setSearchQuery(hotQuery);
    handleSearch(hotQuery);
  };

  // 处理历史搜索
  const handleHistorySearch = (historyItem) => {
    setSearchQuery(historyItem.query);
    handleSearch(historyItem.query);
  };

  // 删除历史记录
  const handleRemoveHistory = (index, e) => {
    e.stopPropagation();
    dispatch(removeHistory(index));
  };

  // 清空历史记录
  const handleClearHistory = () => {
    dispatch(clearHistory());
  };

  // 加载更多数据
  const loadMore = () => {
    if (loading || !hasMore) return;
    
    setLoading(true);
    
    setTimeout(() => {
      const filteredList = list.filter(item => item.type === activeKey);
      const nextPage = page + 1;
      const nextList = filteredList.slice(0, nextPage * pageSize);
      
      setActiveList(nextList);
      setPage(nextPage);
      setHasMore(nextList.length < filteredList.length);
      setLoading(false);
    }, 300);
  };

  // 滚动加载
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        loadMore();
      }
    }, { threshold: 0.1 });

    if (lastItemRef.current) {
      observer.observe(lastItemRef.current);
    }

    return () => {
      if (lastItemRef.current) {
        observer.unobserve(lastItemRef.current);
      }
    };
  }, [loading, hasMore]);

  // 初始化
  useEffect(() => {
    getList();
  }, []);

  // 显示前3个tab
  const visibleTabs = showAllTabs ? tabs : tabs.slice(0, 3);

  // 渲染函数
  return (
    <div>
      {/* 搜索框 */}
      <div style={{ 
        position: 'relative', 
        marginBottom: '20px',
        padding: '0 20px'
      }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            onFocus={() => setShowHistory(true)}
            placeholder="搜索视频..."
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '16px'
            }}
          />
          <button
            onClick={() => handleSearch()}
            style={{
              padding: '10px 20px',
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            搜索
          </button>
        </div>

        {/* 搜索历史面板 */}
        {showHistory && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '20px',
            right: '20px',
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginTop: '5px',
            zIndex: 100
          }}>
            {/* 历史记录 */}
            {history.length > 0 && (
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px',
                  borderBottom: '1px solid #eee'
                }}>
                  <span>历史记录</span>
                  <button
                    onClick={handleClearHistory}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#999',
                      cursor: 'pointer'
                    }}
                  >
                    清空
                  </button>
                </div>
                
                {history.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleHistorySearch(item)}
                    style={{
                      padding: '10px',
                      borderBottom: '1px solid #f5f5f5',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <span>{item.query}</span>
                      <span style={{ fontSize: '12px', color: '#999', marginLeft: '10px' }}>
                        {item.time} • {item.count}个结果
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleRemoveHistory(index, e)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#999',
                        cursor: 'pointer'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 大家都在搜 */}
            <div style={{ padding: '10px' }}>
              <div style={{ marginBottom: '8px', color: '#666' }}>大家都在搜</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {hotSearches.map((hot, index) => (
                  <span
                    key={index}
                    onClick={() => handleHotSearch(hot)}
                    style={{
                      padding: '4px 12px',
                      background: '#f0f0f0',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    {hot}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 点击外部关闭历史面板 */}
        {showHistory && (
          <div
            onClick={() => setShowHistory(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 99
            }}
          />
        )}
      </div>

      {/* 搜索结果 */}
      {searchResults.length > 0 && (
        <div style={{ padding: '0 20px' }}>
          <h3>搜索结果 ({searchResults.length})</h3>
          {searchResults.map((item) => (
            <div
              key={item.id}
              style={{
                padding: '12px',
                border: '1px solid #eee',
                marginBottom: '10px',
                borderRadius: '4px'
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{item.title}</div>
              <div style={{ color: '#666' }}>类型: {item.type}</div>
            </div>
          ))}
        </div>
      )}

      {/* 如果没有搜索结果，显示分类视频 */}
      {searchResults.length === 0 && (
        <>
          {/* Tab切换 */}
          <div style={{ padding: '0 20px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {visibleTabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #ddd',
                    background: activeKey === tab.key ? '#007bff' : '#fff',
                    color: activeKey === tab.key ? '#fff' : '#333',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
              
              {tabs.length > 3 && (
                <button
                  onClick={() => setShowAllTabs(!showAllTabs)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #ddd',
                    background: '#f5f5f5',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {showAllTabs ? '收起' : '更多...'}
                </button>
              )}
            </div>
          </div>

          {/* 视频列表 */}
          <div style={{ padding: '0 20px' }}>
            {activeList.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#999' }}>
                暂无该分类视频
              </div>
            ) : (
              <div>
                {activeList.map((item, index) => (
                  <div 
                    key={item.id} 
                    ref={index === activeList.length - 1 ? lastItemRef : null}
                    style={{
                      padding: '12px',
                      border: '1px solid #eee',
                      marginBottom: '10px',
                      borderRadius: '4px'
                    }}
                  >
                    <div style={{ fontWeight: 'bold' }}>{item.title}</div>
                    <div style={{ color: '#666', marginTop: '5px' }}>类型: {item.type}</div>
                  </div>
                ))}
                
                {/* 加载状态 */}
                {loading && (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    <div style={{
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid #f3f3f3',
                      borderTop: '2px solid #007bff',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginRight: '8px'
                    }}></div>
                    加载中...
                  </div>
                )}
                
                {/* 没有更多数据 */}
                {!hasMore && activeList.length > 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    没有更多了
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}