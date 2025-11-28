import React from 'react';
import * as d3 from 'd3';

const PricePredictionChart = ({ actualData, predictedData, btcData, currentSymbol }) => {
  const svgRef = React.useRef();
  const containerRef = React.useRef();

  React.useEffect(() => {
    if (!actualData || !actualData.length) return;

    const margin = { top: 20, right: 60, bottom: 40, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Parse dates function (same as before)
    const parseDate = (dateInput) => {
      if (!dateInput) return null;
      try {
        if (dateInput instanceof Date) return dateInput;
        if (typeof dateInput === 'string') {
          if (dateInput.includes('T')) {
            return d3.utcParse("%Y-%m-%dT%H:%M:%S.%LZ")(dateInput);
          } else {
            return d3.utcParse("%Y-%m-%d")(dateInput);
          }
        }
        if (typeof dateInput === 'number') return new Date(dateInput);
        return null;
      } catch (error) {
        console.warn('Failed to parse date:', dateInput, error);
        return null;
      }
    };
    
    // Prepare data
    const data = actualData.map(d => {
      const date = parseDate(d.timeClose) || parseDate(d.timestamp) || parseDate(d.date) || parseDate(d.time);
      if (!date) return null;
      
      const actualValue = d.close ? +d.close : null;
      if (actualValue === null || isNaN(actualValue)) return null;

      let predictedValue = null;
      if (predictedData) {
        const prediction = predictedData.find(p => {
          const predDate = parseDate(p.timeClose) || parseDate(p.timestamp) || parseDate(p.date) || parseDate(p.time);
          return predDate && date.getTime() === predDate.getTime();
        });
        if (prediction && prediction.predicted != null) {
          predictedValue = +prediction.predicted;
          if (isNaN(predictedValue)) predictedValue = null;
        }
      }

      let btcValue = null;
      if (btcData && currentSymbol && currentSymbol !== 'BTC') {
        const btcPoint = btcData.find(b => {
          const btcDate = parseDate(b.timeClose) || parseDate(b.timestamp) || parseDate(b.date) || parseDate(b.time);
          return btcDate && date.getTime() === btcDate.getTime();
        });
        if (btcPoint && btcPoint.close != null) {
          btcValue = +btcPoint.close;
          if (isNaN(btcValue)) btcValue = null;
        }
      }
      
      return {
        date: date,
        actual: actualValue,
        predicted: predictedValue,
        btc: btcValue
      };
    }).filter(d => d !== null && d.date && !isNaN(d.actual));

    if (data.length === 0) return;

    // Check if we have BTC data
    const hasBTCData = btcData && currentSymbol && currentSymbol !== 'BTC' && data.some(d => d.btc !== null);

    // Create separate scales for main coin and BTC
    const xScale = d3.scaleTime()
      .domain(d3.extent(data, d => d.date))
      .range([0, width])
      .nice();

    // Scale for main coin (left axis)
    const mainCoinValues = data.flatMap(d => {
      const values = [d.actual];
      if (d.predicted !== null) values.push(d.predicted);
      return values;
    });

    const yScaleLeft = d3.scaleLinear()
      .domain([d3.min(mainCoinValues) * 0.98, d3.max(mainCoinValues) * 1.02])
      .range([height, 0])
      .nice();

    // Scale for BTC (right axis) - only if showing BTC
    let yScaleRight = null;
    if (hasBTCData) {
      const btcValues = data.map(d => d.btc).filter(v => v !== null && !isNaN(v));
      if (btcValues.length > 0) {
        yScaleRight = d3.scaleLinear()
          .domain([d3.min(btcValues) * 0.98, d3.max(btcValues) * 1.02])
          .range([height, 0])
          .nice();
      }
    }

    // Lines
    const line = d3.line()
      .x(d => xScale(d.date))
      .y(d => yScaleLeft(d.actual))
      .defined(d => d.actual != null && !isNaN(d.actual));

    const predictionLine = d3.line()
      .x(d => xScale(d.date))
      .y(d => yScaleLeft(d.predicted))
      .defined(d => d.predicted != null && !isNaN(d.predicted));

    const btcLine = d3.line()
      .x(d => xScale(d.date))
      .y(d => yScaleRight ? yScaleRight(d.btc) : 0)
      .defined(d => d.btc != null && !isNaN(d.btc) && yScaleRight);

    // Add actual price line
    svg.append("path")
      .datum(data)
      .attr("class", "line actual")
      .attr("d", line)
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2)
      .attr("fill", "none");

    // Add BTC line with right axis
    if (hasBTCData && yScaleRight) {
      const btcChartData = data.filter(d => d.btc !== null && !isNaN(d.btc));
      if (btcChartData.length > 0) {
        svg.append("path")
          .datum(btcChartData)
          .attr("class", "line btc")
          .attr("d", btcLine)
          .attr("stroke", "#f59e0b")
          .attr("stroke-width", 2)
          .attr("fill", "none");

        // Add right axis for BTC
        svg.append("g")
          .attr("transform", `translate(${width}, 0)`)
          .call(d3.axisRight(yScaleRight).ticks(5))
          .selectAll("text")
          .style("font-size", "10px")
          .style("fill", "#f59e0b");
      }
    }

    // Add prediction line
    const predictionData = data.filter(d => d.predicted != null && !isNaN(d.predicted));
    if (predictionData.length > 0) {
      svg.append("path")
        .datum(predictionData)
        .attr("class", "line predicted")
        .attr("d", predictionLine)
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5")
        .attr("fill", "none");
    }

    // Add points for better visibility (optional)
    svg.selectAll(".actual-point")
      .data(data.slice(-20)) // Only show last 20 points to avoid clutter
      .enter()
      .append("circle")
      .attr("class", "actual-point")
      .attr("cx", d => xScale(d.date))
      .attr("cy", d => yScaleLeft(d.actual))
      .attr("r", 2)
      .attr("fill", "#3b82f6");

    // Axes
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll("text")
      .style("font-size", "10px")
      .style("fill", "var(--text)");

    svg.append("g")
      .call(d3.axisLeft(yScaleLeft).ticks(5))
      .selectAll("text")
      .style("font-size", "10px")
      .style("fill", "#3b82f6");

    // Axis labels
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "#3b82f6")
      .text(`${currentSymbol} Price (USD)`);

    if (hasBTCData && yScaleRight) {
      svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", width + margin.right - 10)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#f59e0b")
        .text("BTC Price (USD)");
    }

    svg.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 5})`)
      .style("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "var(--text)")
      .text("Date");

    // Grid lines
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale)
        .ticks(5)
        .tickSize(-height)
        .tickFormat("")
      )
      .style("stroke-dasharray", "3,3")
      .style("stroke", "var(--border)")
      .style("opacity", 0.3);

    svg.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(yScaleLeft)
        .ticks(5)
        .tickSize(-width)
        .tickFormat("")
      )
      .style("stroke-dasharray", "3,3")
      .style("stroke", "var(--border)")
      .style("opacity", 0.3);

    // Legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - 180}, 20)`);

    legend.append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 25)
      .attr("y2", 0)
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2);

    legend.append("text")
      .attr("x", 30)
      .attr("y", 0)
      .attr("dy", "0.35em")
      .text(`${currentSymbol} Price`)
      .style("font-size", "11px")
      .style("fill", "var(--text)");

    if (hasBTCData) {
      legend.append("line")
        .attr("x1", 0)
        .attr("y1", 20)
        .attr("x2", 25)
        .attr("y2", 20)
        .attr("stroke", "#f59e0b")
        .attr("stroke-width", 2);

      legend.append("text")
        .attr("x", 30)
        .attr("y", 20)
        .attr("dy", "0.35em")
        .text("BTC Price")
        .style("font-size", "11px")
        .style("fill", "var(--text)");
    }

    if (predictionData.length > 0) {
      const yOffset = hasBTCData ? 40 : 20;
      legend.append("line")
        .attr("x1", 0)
        .attr("y1", yOffset)
        .attr("x2", 25)
        .attr("y2", yOffset)
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5");

      legend.append("text")
        .attr("x", 30)
        .attr("y", yOffset)
        .attr("dy", "0.35em")
        .text(`${currentSymbol} Predicted`)
        .style("font-size", "11px")
        .style("fill", "var(--text)");
    }

  }, [actualData, predictedData, btcData, currentSymbol]);

  if (!actualData || actualData.length === 0) {
    return (
      <div className="chart-container" ref={containerRef}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '400px',
          color: 'var(--muted)',
          fontSize: '0.9rem'
        }}>
          No data available for chart
        </div>
      </div>
    );
  }

  return (
    <div className="chart-container" ref={containerRef}>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default PricePredictionChart;