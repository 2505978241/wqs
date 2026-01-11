import axios from 'axios'
import React, { useEffect, useState } from 'react'

export default function CarList() {
  // 核心状态
  const [originalList, setOriginalList] = useState([])
  const [displayList, setDisplayList] = useState([])
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [sortType, setSortType] = useState('latest')
  const [currentCar, setCurrentCar] = useState(null)
  const [loading, setLoading] = useState(true)

  // 提取唯一筛选选项
  const cityOptions = [...new Set(originalList.map(i => i.city))].filter(Boolean)
  const brandOptions = [...new Set(originalList.map(i => i.brand))].filter(Boolean)
  const modelOptions = [...new Set(originalList.map(i => i.model))].filter(Boolean)

  // 获取数据
  useEffect(() => {
    axios.get('http://localhost:3000/cars')
      .then(res => {
        setOriginalList(res.data)
        setDisplayList(res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  // 筛选+排序
  useEffect(() => {
    let result = originalList.filter(item => 
      (!selectedCity || item.city === selectedCity) &&
      (!selectedBrand || item.brand === selectedBrand) &&
      (!selectedModel || item.model === selectedModel)
    )
    // 排序逻辑
    if (sortType === 'priceAsc') result.sort((a, b) => a.price - b.price)
    if (sortType === 'priceDesc') result.sort((a, b) => b.price - a.price)
    if (sortType === 'latest') result.sort((a, b) => new Date(b.latestRelease) - new Date(a.latestRelease))
    setDisplayList(result)
  }, [selectedCity, selectedBrand, selectedModel, sortType, originalList])

  // 清空单个条件
  const clearItem = (type) => {
    if (type === 'city') setSelectedCity('')
    if (type === 'brand') setSelectedBrand('')
    if (type === 'model') setSelectedModel('')
    if (type === 'sort') setSortType('latest')
  }

  if (loading) return <div>加载中...</div>

  return (
    <div style={{ padding: '20px' }}>
      {!currentCar ? (
        <>
          {/* 已选条件 */}
          <div style={{ margin: '10px 0', padding: '10px', border: '1px solid #eee' }}>
            {selectedCity && <span style={{ margin: '0 5px' }}>城市:{selectedCity} <span onClick={() => clearItem('city')} style={{ cursor: 'pointer' }}>×</span></span>}
            {selectedBrand && <span style={{ margin: '0 5px' }}>品牌:{selectedBrand} <span onClick={() => clearItem('brand')} style={{ cursor: 'pointer' }}>×</span></span>}
            {selectedModel && <span style={{ margin: '0 5px' }}>车型:{selectedModel} <span onClick={() => clearItem('model')} style={{ cursor: 'pointer' }}>×</span></span>}
            <span>排序:{sortType === 'latest' ? '最新' : sortType === 'priceAsc' ? '低价' : '高价'} <span onClick={() => clearItem('sort')} style={{ cursor: 'pointer' }}>×</span></span>
          </div>

          {/* 筛选按钮 */}
          <div style={{ margin: '10px 0', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <h4>城市</h4>
              {cityOptions.map(c => <button key={c} onClick={() => setSelectedCity(s => s === c ? '' : c)} style={{ margin: '0 5px', background: selectedCity === c ? '#1890ff' : '#fff', color: selectedCity === c ? '#fff' : '#000' }}>{c}</button>)}
            </div>
            <div>
              <h4>品牌</h4>
              {brandOptions.map(b => <button key={b} onClick={() => setSelectedBrand(s => s === b ? '' : b)} style={{ margin: '0 5px', background: selectedBrand === b ? '#1890ff' : '#fff', color: selectedBrand === b ? '#fff' : '#000' }}>{b}</button>)}
            </div>
            <div>
              <h4>车型</h4>
              {modelOptions.map(m => <button key={m} onClick={() => setSelectedModel(s => s === m ? '' : m)} style={{ margin: '0 5px', background: selectedModel === m ? '#1890ff' : '#fff', color: selectedModel === m ? '#fff' : '#000', whiteSpace: 'nowrap' }}>{m}</button>)}
            </div>
          </div>

          {/* 排序按钮 */}
          <div style={{ margin: '10px 0' }}>
            <button onClick={() => setSortType('latest')} style={{ background: sortType === 'latest' ? '#1890ff' : '#fff', color: sortType === 'latest' ? '#fff' : '#000' }}>最新发布</button>
            <button onClick={() => setSortType('priceAsc')} style={{ background: sortType === 'priceAsc' ? '#1890ff' : '#fff', color: sortType === 'priceAsc' ? '#fff' : '#000' }}>价格从低到高</button>
            <button onClick={() => setSortType('priceDesc')} style={{ background: sortType === 'priceDesc' ? '#1890ff' : '#fff', color: sortType === 'priceDesc' ? '#fff' : '#000' }}>价格从高到低</button>
          </div>

          {/* 车辆列表 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px', marginTop: '20px' }}>
            {displayList.map(car => (
              <div key={car.id} onClick={() => setCurrentCar(car)} style={{ border: '1px solid #eee', padding: '10px', cursor: 'pointer' }}>
                <p>品牌:{car.brand}</p>
                <p>车型:{car.model}</p>
                <p>价格:¥{car.price}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        // 详情页
        <div>
          <button onClick={() => setCurrentCar(null)}>返回</button>
          <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
            <div>
              <h2>{currentCar.brand} - {currentCar.model}</h2>
              <p>价格:¥{currentCar.price}</p>
              <p>城市:{currentCar.city}</p>
              <p>发布时间:{currentCar.latestRelease}</p>
              <p>车主:{currentCar.owner}</p>
            </div>
            <div style={{ borderLeft: '1px solid #eee', paddingLeft: '20px' }}>
              <h3>车主电话</h3>
              <p style={{ fontSize: '20px', color: '#1890ff' }}>{currentCar.ownerPhone}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}