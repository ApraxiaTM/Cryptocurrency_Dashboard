import React from 'react';
import * as d3 from 'd3';

const ModelComparisonChart = ({ modelMetrics }) => {
  const svgRef = React.useRef();

  React.useEffect(() => {
    if (!modelMetrics || !modelMetrics.length) return;

    const margin = { top: 20, right: 30, bottom: 40, left: 80 };
    const width = 600 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Group by model
    const models = [...new Set(modelMetrics.map(m => m.model))];
    const metrics = ['accuracy', 'precision', 'recall', 'f1'];

    const xScale = d3.scaleBand()
      .domain(models)
      .range([0, width])
      .padding(0.2);

    const yScale = d3.scaleLinear()
      .domain([0, 1])
      .range([height, 0]);

    const colorScale = d3.scaleOrdinal()
      .domain(metrics)
      .range(['#3b82f6', '#ef4444', '#10b981', '#f59e0b']);

    // Create groups for each model
    const modelGroups = svg.selectAll(".model-group")
      .data(models)
      .enter()
      .append("g")
      .attr("class", "model-group")
      .attr("transform", d => `translate(${xScale(d)}, 0)`);

    // Add bars for each metric
    metrics.forEach((metric, i) => {
      modelGroups.each(function(model) {
        const metricValue = modelMetrics.find(m => m.model === model && m.metric === metric)?.value || 0;
        
        d3.select(this)
          .append("rect")
          .attr("x", i * (xScale.bandwidth() / metrics.length))
          .attr("y", yScale(metricValue))
          .attr("width", xScale.bandwidth() / metrics.length - 2)
          .attr("height", height - yScale(metricValue))
          .attr("fill", colorScale(metric))
          .attr("opacity", 0.8);
      });
    });

    // Axes
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale));

    svg.append("g")
      .call(d3.axisLeft(yScale).ticks(5));

    // Legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - 100}, 0)`);

    metrics.forEach((metric, i) => {
      legend.append("rect")
        .attr("x", 0)
        .attr("y", i * 20)
        .attr("width", 15)
        .attr("height", 15)
        .attr("fill", colorScale(metric));

      legend.append("text")
        .attr("x", 20)
        .attr("y", i * 20 + 7.5)
        .attr("dy", "0.35em")
        .text(metric.charAt(0).toUpperCase() + metric.slice(1))
        .style("font-size", "10px")
        .style("fill", "var(--text)");
    });

  }, [modelMetrics]);

  return <svg ref={svgRef}></svg>;
};

export default ModelComparisonChart;