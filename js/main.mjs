export function main(userQuery) {
  const main = document.querySelector('.content')
  console.log(userQuery)
  const user = userQuery.data.userData[0]
  main.innerHTML += userData(user)

  //function render skills
  const skills = userQuery.data.skills.module_level


  //function to render module stuff
  const module_xp = user.totalModuleXp.aggregate.sum.amount
  const module_level = user.module_level[0].level
  const transactions = userQuery.data.module_transactions
  const auditRatio = user.auditRatio
  const projects = userQuery.data.projects
  main.innerHTML += renderModule(module_xp, module_level, transactions, auditRatio, projects, skills)


  //function to render piscine go
  const go_xp = user.totalGoXp.aggregate.sum.amount
  const go_level = user.piscineGo_level[0].level
  const go_transaction = userQuery.data.piscineGo_result
  renderGo(go_xp, go_level, go_transaction)


  //functio to render piscine js
  const js_xp = user.totalJsXp.aggregate.sum.amount
  const js_level = user.piscineJs_level[0].level
  const js_transaction = userQuery.data.piscineJs_result
  renderJs(js_xp, js_level, js_transaction)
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

function renderModule(xp, level, transactions, ratio, projects, skills) {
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

}

function renderJs(xp, level, transaction) {
  const data = transaction.map(project => flattenObject(project))
  console.log("this is the data for piscine Js ", data)
  const nameMap = data.reduce((acc, obj) => {
    const name = obj.name
    acc[name] = (acc[name] || 0) + 1
    return acc
  }, {})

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

