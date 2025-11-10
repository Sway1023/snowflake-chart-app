import React from 'react';
import './Controls.css';

const Controls = ({ 
  data, 
  onDimensionChange, 
  highlightedArea, 
  onHighlightChange,
  onReset,
  type,
  onTypeChange 
}) => {
  const dimensions = ['value', 'future', 'past', 'health', 'dividend'];

  return (
    <div className="controls-panel">
      <div className="type-controls">
        <h3>图表类型</h3>
        <div className="radio-group">
          <label className="radio-label">
            <input
              type="radio"
              name="type"
              value="COMPANY"
              checked={type === 'COMPANY'}
              onChange={(e) => onTypeChange(e.target.value)}
            />
            COMPANY
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="type"
              value="TOC"
              checked={type === 'TOC'}
              onChange={(e) => onTypeChange(e.target.value)}
            />
            TOC
          </label>
        </div>
      </div>

      <div className="score-controls">
        <h3>调整维度分数</h3>
        {dimensions.map(dimensionName => {
          const dimension = data.companies_score.find(d => d.name === dimensionName);
          return (
            <div key={dimensionName} className="score-control">
              <label>{dimensionName.toUpperCase()}</label>
              <input
                type="number"
                min="0"
                max="7"
                value={dimension.value}
                onChange={(e) => onDimensionChange(dimensionName, parseInt(e.target.value) || 0)}
              />
            </div>
          );
        })}
      </div>
      
      <div className="highlight-controls">
        <h3>选择高亮区域</h3>
        <div className="radio-group">
          {dimensions.map(dimensionName => (
            <label key={dimensionName} className="radio-label">
              <input
                type="radio"
                name="highlight"
                value={dimensionName}
                checked={highlightedArea === dimensionName}
                onChange={() => onHighlightChange(dimensionName)}
                disabled={type !== 'TOC'}
              />
              {dimensionName.toUpperCase()}
            </label>
          ))}
        </div>
      </div>
      
      <button className="reset-button" onClick={onReset}>
        重置
      </button>
    </div>
  );
};

export default Controls;