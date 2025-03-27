export function drawRadarChart(chartData, options = {}) {
    
    const totalWidth = options.width || 250;
    const totalHeight = options.height || 250;
    // Extra space added to the viewBox to include labels
    const extra = options.extraMargin || 50;
    
    // Expanded viewBox covers extra margins
    const viewBoxValue = `${-extra} ${-extra} ${totalWidth + 2 * extra} ${totalHeight + 2 * extra}`;
    
    // The actual drawing radius (using full width/height)
    const radius = Math.min(totalWidth, totalHeight) / 2;
    
    const cfg = {
      levels: options.levels || 5,
      maxValue: options.maxValue || 100,
      labelFactor: options.labelFactor || 1.1,
      opacityArea: options.opacityArea || 0.35,
      dotRadius: options.dotRadius || 3,
      strokeWidth: options.strokeWidth || 2,
    };
    
    const allAxis = chartData.map(d => d.axis);
    const totalAxes = allAxis.length;
    const angleSlice = (Math.PI * 2) / totalAxes;
    
    // Create the SVG element with an expanded viewBox.
    const svg = d3.create("svg")
      .attr("width", totalWidth)
      .attr("height", totalHeight)
      .attr("viewBox", viewBoxValue)
      .attr("class", "radar-chart");
    
    // Center the chart
    const g = svg.append("g")
      .attr("transform", `translate(${totalWidth / 2}, ${totalHeight / 2})`);
    
    // Draw concentric circles.
    for (let level = 0; level < cfg.levels; level++) {
      const rLevel = radius * ((level + 1) / cfg.levels);
      g.append("circle")
        .attr("r", rLevel)
        .attr("fill", "none")
        .attr("stroke", "#CDCDCD")
        .attr("stroke-dasharray", "2,2");
    }
    
    // Draw axis lines and labels.
    const axisGrid = g.append("g").attr("class", "axisWrapper");
    allAxis.forEach((axis, i) => {
      const angle = i * angleSlice - Math.PI / 2;
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      axisGrid.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", x)
        .attr("y2", y)
        .attr("stroke", "#CDCDCD")
        .attr("stroke-width", 1);
      // Place axis labels
      axisGrid.append("text")
        .attr("x", x * cfg.labelFactor)
        .attr("y", y * cfg.labelFactor)
        .attr("dy", "0.35em")
        .style("font-size", "10px")
        .attr("text-anchor", x < 0 ? "end" : "start")
        .text(axis);
    });
    
    // Function to compute (x,y) for a given data point.
    function getPoint(d, i) {
      const angle = i * angleSlice - Math.PI / 2;
      const rValue = radius * (d.value / cfg.maxValue);
      return { x: rValue * Math.cos(angle), y: rValue * Math.sin(angle) };
    }
    
    // Radar line generator.
    const radarLine = d3.lineRadial()
      .radius((d, i) => radius * (d.value / cfg.maxValue))
      .angle((d, i) => i * angleSlice)
      .curve(d3.curveLinearClosed);
    
    g.append("path")
      .datum(chartData)
      .attr("d", radarLine)
      .attr("fill", "#1f77b4")
      .attr("fill-opacity", cfg.opacityArea)
      .attr("stroke", "#1f77b4")
      .attr("stroke-width", cfg.strokeWidth);
    
    // Draw vertex circles and numeric labels.
    chartData.forEach((d, i) => {
      const point = getPoint(d, i);
      g.append("circle")
        .attr("cx", point.x)
        .attr("cy", point.y)
        .attr("r", cfg.dotRadius)
        .attr("fill", "#1f77b4")
        .attr("stroke", "#fff")
        .attr("stroke-width", 1.5);
      g.append("text")
        .attr("x", point.x + (point.x >= 0 ? 8 : -8))
        .attr("y", point.y)
        .attr("dy", "0.35em")
        .attr("font-size", "10px")
        .attr("fill", "#333")
        .attr("text-anchor", point.x >= 0 ? "start" : "end")
        .text(d.value);
    });
    
    return svg.node().outerHTML;
  }
  