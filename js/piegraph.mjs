export function generatePieChart(data) {
    // Count pass (grade 1) and fail (grade 0) entries.
    const passCount = data.filter(d => d.grade === 1).length;
    const failCount = data.filter(d => d.grade === 0).length;
    const total = passCount + failCount;
    
    // Pie chart data.
    const pieData = [
      { label: "Pass", value: passCount, color: "#4CAF50" },
      { label: "Fail", value: failCount, color: "#F44336" }
    ];
    
    // Dimensions.
    const width = 400, height = 400;
    const radius = Math.min(width, height) / 2 - 40;
    
    // Create a detached SVG element.
    const svg = d3.create("svg")
      .attr("width", width)
      .attr("height", height);
    
    // Create a group element to center the pie chart.
    const g = svg.append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);
    
    // Generate the pie slices.
    const pie = d3.pie()
      .value(d => d.value)
      .sort(null);
    
    // Create an arc generator.
    const arc = d3.arc()
      .innerRadius(0)
      .outerRadius(radius);
    
    // For placing labels, use an arc with a smaller radius.
    const labelArc = d3.arc()
      .innerRadius(radius * 0.6)
      .outerRadius(radius * 0.6);
    
    // Draw each slice.
    const arcs = g.selectAll(".arc")
      .data(pie(pieData))
      .enter()
      .append("g")
      .attr("class", "arc");
    
    arcs.append("path")
      .attr("d", arc)
      .attr("fill", d => d.data.color)
      .style("stroke", "#fff")
      .style("stroke-width", "2px");
    
    // Add text labels inside each slice.
    arcs.append("text")
      .attr("transform", d => `translate(${labelArc.centroid(d)})`)
      .attr("class", "chart-label")
      .attr("text-anchor", "middle")
      .text(d => {
        const percentage = total === 0 ? 0 : ((d.data.value / total) * 100).toFixed(1);
        return `${d.data.label}: ${percentage}%`;
      });
    
    // Display the total attempts below the chart.
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", height - 20)
      .attr("class", "total-text")
      .text(`Total Attempts: ${total}`);
    
    // Return the SVG as an HTML string.
    return svg.node().outerHTML;
 
 }
