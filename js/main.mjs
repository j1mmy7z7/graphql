export function main(userQuery) {
  const main = document.querySelector('.content')
  console.log(userQuery)
  const user = userQuery.data.userData[0]
  main.innerHTML += userData(user)

  
  
  //function to render module stuff
  const module_xp = user.totalModuleXp.aggregate.sum.amount
  const module_level = user.module_level[0].level
  const transactions = userQuery.data.module_transactions
  const auditRatio = user.auditRatio
  const projects = userQuery.data.projects
  main.innerHTML += renderModule(module_xp, module_level, transactions, auditRatio, projects)
  
  
  //function to render piscine go
  const go_xp = user.totalGoXp.aggregate.sum.amount
  const go_level = user.piscineGo_level[0].level
  const go_transaction = userQuery.data.piscineGo_result
  main.innerHTML += renderGo(go_xp, go_level, go_transaction)
  
  
  //functio to render piscine js
  const js_xp = user.totalJsXp.aggregate.sum.amount
  const js_level = user.piscineJs_level[0].level
  const js_transaction = userQuery.data.piscineJs_result
  main.innerHTML += renderJs(js_xp, js_level, js_transaction)
 
  //function render skills
  const skills = userQuery.data.skills
  console.log(renderSkills(skills))
  const charts = renderSkills(skills)
  main.appendChild(charts)

}

function userData(user) {
  return `
    <div class="user-data">
        <div class="name">  </span>
            <span> Welcome ${user.firstName} ${user.lastName} </span>
            <span> ${user.email} </span>
            <span> Campus: ${user.campus} </span>
        </div>
    </div>

    `
}

function renderModule(xp, level, transactions, ratio, projects) {
  return `
    <div class="module">
        <div class="xp">
            ${Math.round(Number(xp) / 1000)}
        </div>
        <div class="level module"> 
            Level: ${level}
        </div>
        <div class="ratio"> 
            audit ratio: ${Number(ratio).toFixed(1)}
        </div>
        <div class="transactions"> 
            ${createLineGraph(transactions)}
        </div> 
        <div class="projects"> 
            ${sortProjects(projects)}
        </div>
    </div> 
`
}

function renderGo(xp, level, transaction) {
  const data = transaction.map(project => flattenObject(project))
  console.log("this is data for piscine Go", data)
  const nameMap = data.reduce((acc, obj) => {
    const name = obj.name
    acc[name] = (acc[name] || 0) + 1
    return acc
  }, {})

  return generatePieChart(data)

}

function renderJs(xp, level, transaction) {
  const data = transaction.map(project => flattenObject(project))
  console.log("this is the data for piscine Js ", data)
  const nameMap = data.reduce((acc, obj) => {
    const name = obj.name
    acc[name] = (acc[name] || 0) + 1
    return acc
  }, {})

  return generatePieChart(data)

}


function sortProjects(projects) {
  const flat = projects.map(project => flattenObject(project))
  flat.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
  flat.forEach(project => {
    project.createdAt = formatDateString(project.createdAt)
    project.updatedAt = formatDateString(project.updatedAt)
  })
  return ` 
        ${flat.map(project => `
            <div class="project"> 
                <span> Project: ${project.name} </span>
                <span> CreatedAt: ${project.createdAt}</span>
                <span> UpdatedAt: ${project.updatedAt}</span>
                <span> Grade: ${project.grade}</span>
            </div>`).join('')}
    `
}


//helper function for flattening data
function flattenObject(obj, result = {}) {
  for (let key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      flattenObject(obj[key], result);
    } else {
      if (result[key]) {
        result[key] = [].concat(result[key], obj[key]);
      } else {
        result[key] = obj[key];
      }
    }
  }
  return result;
}

function formatDateString(dateString) {
  const date = new Date(dateString)

  const optionsDate = { month: 'short', day: 'numeric', year: 'numeric' }
  const formattedDate = date.toLocaleDateString('en-US', optionsDate)

  const optionsTime = { hour: 'numeric', minute: '2-digit', hour12: true }
  const formattedTime = date.toLocaleTimeString('en-US', optionsTime).toLowerCase()

  return `${formattedDate} at ${formattedTime}`
}

function createLineGraph(transactions) {
  const data = transactions.map(project => flattenObject(project))
  const processed = data
    .map(d => ({
      date: new Date(d.createdAt),
      amount: d.amount / 1000 // Convert to KB
    }))
    .sort((a, b) => a.date - b.date);

  // Calculate cumulative totals
  let runningTotal = 0;
  const cumulativeData = processed.map(d => {
    runningTotal += d.amount;
    return {
      date: d.date,
      amount: runningTotal,
      kbAdded: d.amount // Store individual KB addition
    };
  });

  // Add initial zero point
  if (cumulativeData.length > 0) {
    cumulativeData.unshift({
      date: new Date(cumulativeData[0].date.getTime() - 86400000),
      amount: 0,
      kbAdded: 0
    });
  }

  // Visualization config
  const width = 800;
  const height = 400;
  const margin = { top: 50, right: 50, bottom: 40, left: 50 };
  const svgNS = "http://www.w3.org/2000/svg";

  // Create scales
  const xScale = d3.scaleTime()
    .domain(d3.extent(cumulativeData, d => d.date))
    .range([margin.left, width - margin.right]);

  const yScale = d3.scaleLinear()
    .domain([0, d3.max(cumulativeData, d => d.amount)])
    .range([height - margin.bottom, margin.top]);

  // Line generator
  const line = d3.line()
    .x(d => xScale(d.date))
    .y(d => yScale(d.amount))
    .curve(d3.curveMonotoneX);

  // Date formatting
  const formatDate = d3.timeFormat("%b %Y");
  const firstDate = formatDate(cumulativeData[1].date);
  const lastDate = formatDate(cumulativeData[cumulativeData.length - 1].date);

  return `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="${svgNS}">
  <style>
    .tooltip {
      opacity: 0;
      transition: opacity 0.2s;
      pointer-events: none;
    }
    .dot:hover ~ .tooltip, .dot:active ~ .tooltip { opacity: 1; }
  </style>

  <!-- Main line -->
  <path 
    d="${line(cumulativeData)}"
    fill="none"
    stroke="#2980b9"
    stroke-width="5"
    stroke-linecap="round"
  />

  <!-- Date labels -->
  <text x="${margin.left}" y="${height - 10}" font-size="12" fill="#666">
    ${firstDate}
  </text>
  <text x="${width - margin.right}" y="${height - 10}" font-size="12" fill="#666" text-anchor="end">
    ${lastDate}
  </text>

  <!-- Dynamic total display -->
  <text id="total-kb" x="${width - 150}" y="${margin.top}" text-anchor="end" font-size="12">
    <tspan dy="0">Total KB:</tspan>
    <tspan dy="15" font-weight="600">${runningTotal < 1000 ?
      Math.round(runningTotal) :
      Math.round(runningTotal).toLocaleString()}</tspan>
  </text>

  <!-- Data points with smart positioning -->
  ${cumulativeData.slice(1).map(d => {
        const kb = d.kbAdded.toFixed(2);
        const date = formatDate(d.date);
        const xPos = xScale(d.date);
        const yPos = yScale(d.amount);

        // Calculate tooltip position
        const yThreshold = margin.top + 20;
        const xThreshold = width - 100;

        let tooltipY = yPos - 8;
        let tooltipX = xPos + 10;
        let textAnchor = "start";

        // Adjust for top edge
        if (yPos < yThreshold) {
          tooltipY = yPos + 15;
        }

        // Adjust for right edge
        if (xPos > xThreshold) {
          tooltipX = xPos - 100;
          textAnchor = "end";
        }

        return `
      <g class="marker-group">
        <circle 
          class="dot"
          cx="${xPos}" 
          cy="${yPos}" 
          r="5"
          fill="#2980b9"
        />
        <text class="tooltip"
          x="${tooltipX}"
          y="${tooltipY}"
          font-size="10"
          fill="#666"
          text-anchor="${textAnchor}"
        >
          ${date} - ${kb} KB
        </text>
      </g>
    `;
      }).join('')}
</svg>
`;
}


function generatePieChart(data) {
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

function renderSkills(data) {
   // Grouping keys
   const techSkillsKeys = ["prog", "algo", "sys-admin", "front-end", "back-end", "stat", "stats", "game", "tcp", "ux"];
   const technologiesKeys = ["go", "js", "html", "css", "unix", "docker", "sql", "c", "git"];
   
   const techSkills = [];
   const technologies = [];
   
   data.forEach(item => {
     const key = item.type.replace("skill_", "");
     const entry = { axis: key, value: item.amount };
     if (techSkillsKeys.includes(key)) {
       techSkills.push(entry);
     } else if (technologiesKeys.includes(key)) {
       technologies.push(entry);
     }
   });
   
   // Radar chart drawing function.
   function drawRadarChart(chartData, options = {}) {
     // Chart dimensions (displayed size)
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
   
   // Create a container element for both charts.
   const container = document.createElement("div");
   container.className = "chart-container";
   
   const techDiv = document.createElement("div");
   techDiv.innerHTML = `<div class="chart-title">Tech Skills</div>`;
   techDiv.innerHTML += drawRadarChart(
     techSkills, { maxValue: 100, width: 250, height: 250, extraMargin: 50 }
   );
   
   const techDiv2 = document.createElement("div");
   techDiv2.innerHTML = `<div class="chart-title">Technologies</div>`;
   techDiv2.innerHTML += drawRadarChart(
     technologies, { maxValue: 100, width: 250, height: 250, extraMargin: 50 }
   );
   
   container.appendChild(techDiv);
   container.appendChild(techDiv2);
   
   return container
  }
