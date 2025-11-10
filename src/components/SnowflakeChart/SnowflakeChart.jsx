import React, { useState, useMemo, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import './SnowflakeChart.css';

// 维度顺序
const DIMENSION_ORDER = ['value', 'future', 'past', 'health', 'dividend'];

// 颜色映射
const colorScale = d3.scaleSequential(d3.interpolateBlues)
  .domain([0, 7]);

const SnowflakeChart = ({ 
  type = 'COMPANY', 
  data, 
  onDimensionChange,
  highlightedArea,
  onAreaClick 
}) => {
  const svgRef = useRef();
  const tooltipRef = useRef();

  // 处理数据顺序
  const orderedData = useMemo(() => {
    return DIMENSION_ORDER.map(name => 
      data.companies_score.find(item => item.name === name)
    );
  }, [data]);

  // 绘制雪花图
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 400;
    const height = 400;
    const radius = Math.min(width, height) / 2 - 40;

    // 创建组并移动到中心
    const g = svg.append("g")
      .attr("transform", `translate(${width/2}, ${height/2})`);

    // 创建角度比例尺
    const angleScale = d3.scaleLinear()
      .domain([0, 5])
      .range([0, 2 * Math.PI]);

    // 创建半径比例尺
    const radiusScale = d3.scaleLinear()
      .domain([0, 7])
      .range([0, radius]);

    // 绘制网格线
    for (let i = 1; i <= 7; i++) {
      g.append("circle")
        .attr("r", radiusScale(i))
        .attr("fill", "none")
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 1);
    }

    // 绘制维度轴
    const axisData = orderedData.map((d, i) => ({
      angle: angleScale(i),
      value: d.value,
      name: d.name,
      ...d
    }));

    axisData.forEach((d, i) => {
      g.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", radius * Math.sin(d.angle))
        .attr("y2", -radius * Math.cos(d.angle))
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 1);
    });

    // 绘制数据区域
    const polygonPoints = axisData.map(d => {
      const x = radiusScale(d.value) * Math.sin(d.angle);
      const y = -radiusScale(d.value) * Math.cos(d.angle);
      return [x, y];
    });

    // 添加多边形
    const polygon = g.append("polygon")
      .attr("points", polygonPoints.map(p => p.join(",")).join(" "))
      .attr("fill", "rgba(66, 135, 245, 0.6)")
      .attr("stroke", "rgba(66, 135, 245, 0.8)")
      .attr("stroke-width", 2);

    // 添加维度标签
    axisData.forEach((d, i) => {
      const labelRadius = radius + 20;
      const x = labelRadius * Math.sin(d.angle);
      const y = -labelRadius * Math.cos(d.angle);
      
      g.append("text")
        .attr("x", x)
        .attr("y", y)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#333")
        .style("font-weight", "bold")
        .style("font-size", "12px")
        .text(d.name.toUpperCase());
    });

    // 添加数据点
    axisData.forEach((d, i) => {
      const x = radiusScale(d.value) * Math.sin(d.angle);
      const y = -radiusScale(d.value) * Math.cos(d.angle);
      
      g.append("circle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 4)
        .attr("fill", colorScale(d.value));
    });

    // 添加扇形区域（用于交互）
    const arcGenerator = d3.arc()
      .innerRadius(0)
      .outerRadius(radius)
      .startAngle((d, i) => angleScale(i - 0.5))
      .endAngle((d, i) => angleScale(i + 0.5));

    const sectors = g.selectAll(".sector")
      .data(orderedData)
      .enter()
      .append("path")
      .attr("class", "sector")
      .attr("d", (d, i) => arcGenerator(d, i))
      .attr("fill", "transparent")
      .attr("stroke", "none");

    // 根据类型添加交互
    if (type === 'COMPANY') {
      // 添加鼠标悬停效果
      sectors
        .on("mouseover", function(event, d) {
          d3.select(this)
            .transition()
            .duration(200)
            .attr("fill", "rgba(66, 135, 245, 0.2)");
          
          // 显示Tooltip
          showTooltip(event, d);
        })
        .on("mouseout", function(event, d) {
          d3.select(this)
            .transition()
            .duration(200)
            .attr("fill", "transparent");
          
          // 隐藏Tooltip
          hideTooltip();
        })
        .on("click", function(event, d) {
          // 触发点击事件
          if (onAreaClick) {
            onAreaClick(d.name);
          }
        })
        .style("cursor", "pointer");
    } else if (type === 'TOC' && highlightedArea) {
      // 高亮选中的区域
      const highlightedIndex = DIMENSION_ORDER.indexOf(highlightedArea);
      if (highlightedIndex !== -1) {
        d3.select(svgRef.current)
          .selectAll(".sector")
          .filter((d, i) => i === highlightedIndex)
          .attr("fill", "rgba(255, 200, 0, 0.4)")
          .attr("stroke", "rgba(255, 200, 0, 0.8)")
          .attr("stroke-width", 2);
      }
    }

  }, [orderedData, type, highlightedArea, onAreaClick]);

  // 显示Tooltip
  const showTooltip = (event, data) => {
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "snowflake-tooltip")
      .style("position", "absolute")
      .style("background", "white")
      .style("border", "1px solid #ccc")
      .style("border-radius", "4px")
      .style("padding", "10px")
      .style("box-shadow", "0 2px 10px rgba(0,0,0,0.1)")
      .style("z-index", "1000")
      .style("max-width", "300px")
      .style("font-family", "Arial, sans-serif")
      .style("font-size", "14px");
    
    // 添加标题
    tooltip.append("div")
      .style("font-weight", "bold")
      .style("margin-bottom", "5px")
      .style("color", "#333")
      .text(data.name.toUpperCase());
    
    // 添加描述
    tooltip.append("div")
      .style("margin-bottom", "10px")
      .style("color", "#666")
      .text(data.description);
    
    // 添加分数
    tooltip.append("div")
      .style("margin-bottom", "10px")
      .style("color", "#333")
      .text(`Score: ${data.value}/7`);
    
    // 添加子区域可视化
    const sectionContainer = tooltip.append("div")
      .style("display", "flex")
      .style("gap", "5px")
      .style("margin-bottom", "5px");
    
    data.section.forEach((isActive, i) => {
      sectionContainer.append("div")
        .style("width", "12px")
        .style("height", "12px")
        .style("border-radius", "2px")
        .style("background", isActive ? "#4287f5" : "#e0e0e0");
    });
    
    // 添加子区域说明
    tooltip.append("div")
      .style("font-size", "12px")
      .style("color", "#999")
      .text("Sub-sections: ● Active  ○ Inactive");
    
    // 定位Tooltip
    const [x, y] = d3.pointer(event, document.body);
    tooltip
      .style("left", `${x + 15}px`)
      .style("top", `${y - 15}px`);
  };

  // 隐藏Tooltip
  const hideTooltip = () => {
    d3.selectAll(".snowflake-tooltip").remove();
  };

  return (
    <div className="snowflake-chart">
      <svg ref={svgRef} width={400} height={400}></svg>
    </div>
  );
};

export default SnowflakeChart;