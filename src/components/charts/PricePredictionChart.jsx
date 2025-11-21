import React from 'react';
import * as d3 from 'd3';

const PricePredictionChart = ({ actualData, predictedData }) => {
  const svgRef = React.useRef();
  const containerRef = React.useRef();

  React.useEffect(() => {
    if (!actualData || !actualData.length) return;

    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Parse dates with better error handling
    const parseDate = (dateInput) => {
      if (!dateInput) return null;
      
      try {
        // If it's already a Date object, return it
        if (dateInput instanceof Date) {
          return dateInput;
        }
        
        // If it's a string, parse it
        if (typeof dateInput === 'string') {
          // Handle ISO format like "2025-11-12T00:00:00.000Z"
          if (dateInput.includes('T')) {
            return d3.utcParse("%Y-%m-%dT%H:%M:%S.%LZ")(dateInput);
          } else {
            return d3.utcParse("%Y-%m-%d")(dateInput);
          }
        }
        
        // If it's a number (timestamp), convert to Date
        if (typeof dateInput === 'number') {
          return new Date(dateInput);
        }
        
        console.warn('Unknown date format:', dateInput);
        return null;
      } catch (error) {
        console.warn('Failed to parse date:', dateInput, error);
        return null;
      }
    };
    
    // Prepare data with safe date parsing
    const data = actualData
      .map(d => {
        // Try multiple possible date fields
        const date = parseDate(d.timeClose) || 
                    parseDate(d.timestamp) || 
                    parseDate(d.date) ||
                    parseDate(d.time);
        
        if (!date) {
          console.warn('No valid date found for data point:', d);
          return null;
        }
        
        const actualValue = d.close ? +d.close : null;
        if (actualValue === null || isNaN(actualValue)) {
          console.warn('Invalid actual value:', d.close);
          return null;
        }

        let predictedValue = null;
        if (predictedData) {
          // Find matching prediction by date
          const prediction = predictedData.find(p => {
            const predDate = parseDate(p.timeClose) || 
                           parseDate(p.timestamp) || 
                           parseDate(p.date) ||
                           parseDate(p.time);
            return predDate && date.getTime() === predDate.getTime();
          });
          
          if (prediction && prediction.predicted != null) {
            predictedValue = +prediction.predicted;
            if (isNaN(predictedValue)) {
              predictedValue = null;
            }
          }
        }
        
        return {
          date: date,
          actual: actualValue,
          predicted: predictedValue
        };
      })
      .filter(d => d !== null && d.date && !isNaN(d.actual));

    if (data.length === 0) {
      console.warn('No valid data to display after filtering');
      return;
    }

    console.log('Chart data prepared:', data.length, 'valid points');

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(data, d => d.date))
      .range([0, width])
      .nice();

    const yScale = d3.scaleLinear()
      .domain([
        d3.min(data, d => {
          const values = [d.actual];
          if (d.predicted !== null) values.push(d.predicted);
          return d3.min(values);
        }) * 0.98,
        d3.max(data, d => {
          const values = [d.actual];
          if (d.predicted !== null) values.push(d.predicted);
          return d3.max(values);
        }) * 1.02
      ])
      .range([height, 0])
      .nice();

    // Lines with error handling
    const line = d3.line()
      .x(d => xScale(d.date))
      .y(d => yScale(d.actual))
      .defined(d => d.actual != null && !isNaN(d.actual));

    const predictionLine = d3.line()
      .x(d => xScale(d.date))
      .y(d => yScale(d.predicted))
      .defined(d => d.predicted != null && !isNaN(d.predicted));

    // Add actual price line
    svg.append("path")
      .datum(data)
      .attr("class", "line actual")
      .attr("d", line)
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2)
      .attr("fill", "none");

    // Add prediction line if we have predictions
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

      // Add prediction points for better visibility
      svg.selectAll(".prediction-point")
        .data(predictionData)
        .enter()
        .append("circle")
        .attr("class", "prediction-point")
        .attr("cx", d => xScale(d.date))
        .attr("cy", d => yScale(d.predicted))
        .attr("r", 2)
        .attr("fill", "#ef4444");
    }

    // Add actual price points for better visibility
    svg.selectAll(".actual-point")
      .data(data)
      .enter()
      .append("circle")
      .attr("class", "actual-point")
      .attr("cx", d => xScale(d.date))
      .attr("cy", d => yScale(d.actual))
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
      .call(d3.axisLeft(yScale).ticks(5))
      .selectAll("text")
      .style("font-size", "10px")
      .style("fill", "var(--text)");

    // Axis labels
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "var(--text)")
      .text("Price (USD)");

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
      .style("opacity", 0.5);

    svg.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(yScale)
        .ticks(5)
        .tickSize(-width)
        .tickFormat("")
      )
      .style("stroke-dasharray", "3,3")
      .style("stroke", "var(--border)")
      .style("opacity", 0.5);

    // Legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - 150}, 20)`);

    legend.append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 30)
      .attr("y2", 0)
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2);

    legend.append("text")
      .attr("x", 40)
      .attr("y", 0)
      .attr("dy", "0.35em")
      .text("Actual Price")
      .style("font-size", "12px")
      .style("fill", "var(--text)");

    if (predictionData.length > 0) {
      legend.append("line")
        .attr("x1", 0)
        .attr("y1", 20)
        .attr("x2", 30)
        .attr("y2", 20)
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5");

      legend.append("text")
        .attr("x", 40)
        .attr("y", 20)
        .attr("dy", "0.35em")
        .text("Predicted Price")
        .style("font-size", "12px")
        .style("fill", "var(--text)");
    }

    // Chart title
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", 0 - margin.top / 2)
      .attr("text-anchor", "middle")
      .style("font-size", "14px")
      .style("font-weight", "bold")
      .style("fill", "var(--text)")
      .text("Crypto Price Prediction");

  }, [actualData, predictedData]);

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