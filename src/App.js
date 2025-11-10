import React, { useState } from 'react';
import SnowflakeChart from './components/SnowflakeChart';
import Controls from './components/Controls';
import './App.css';

// 初始数据
const initialData = {
  companies_score: [
    {
      name: "value",
      value: 3,
      description: "Does the company pay a good, reliable and sustainable dividend?",
      section: [true, true, false, false, false, false]
    },
    {
      name: "future",
      value: 7,
      description: "How is the company forecast to perform in the next 1-3 years?",
      section: [true, true, true, true, true, true]
    },
    {
      name: "past",
      value: 5,
      description: "Does the company have strong financial health and manageable debt?",
      section: [false, true, true, true, false, true]
    },
    {
      name: "health",
      value: 7,
      description: "How has the company performed over the past 5 years?",
      section: [true, true, true, true, true, true]
    },
    {
      name: "dividend",
      value: 1,
      description: "Is the company undervalued compared to its peers, industry and forecasted cash flows?",
      section: [false, false, false, false, false, false]
    }
  ]
};

function App() {
  const [data, setData] = useState(initialData);
  const [type, setType] = useState('COMPANY');
  const [highlightedArea, setHighlightedArea] = useState(null);

  // 更新维度分数
  const handleDimensionChange = (dimension, newValue) => {
    setData(prevData => ({
      companies_score: prevData.companies_score.map(item => 
        item.name === dimension ? { ...item, value: newValue } : item
      )
    }));
  };

  // 重置数据
  const handleReset = () => {
    setData(initialData);
    setHighlightedArea(null);
  };

  // 处理区域点击
  const handleAreaClick = (areaName) => {
    alert(`Clicked on ${areaName.toUpperCase()} area`);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>雪花图分析工具</h1>
        <p>交互式五维度雪花图可视化组件</p>
      </header>
      
      <div className="app-content">
        <Controls
          data={data}
          onDimensionChange={handleDimensionChange}
          highlightedArea={highlightedArea}
          onHighlightChange={setHighlightedArea}
          onReset={handleReset}
          type={type}
          onTypeChange={setType}
        />
        
        <div className="chart-container">
          <SnowflakeChart
            type={type}
            data={data}
            onDimensionChange={handleDimensionChange}
            highlightedArea={highlightedArea}
            onAreaClick={handleAreaClick}
          />
        </div>
      </div>
    </div>
  );
}

export default App;