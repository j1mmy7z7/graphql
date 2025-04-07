import { generatePieChart } from "./piegraph.mjs"
import { createLineGraph , flattenObject} from "./lineGraph.mjs"
import { drawRadarChart } from "./radargraph.mjs"

export function main(userQuery) {
  const main = document.querySelector('.content')
  main.innerHTML = ""
  const user = userQuery.data.userData[0]
  main.innerHTML += userData(user)

  
  
  //function to render module stuff
  const module_xp = user.totalModuleXp.aggregate.sum.amount
  const module_level = user.module_level[0].level
  const transactions = userQuery.data.module_transactions
  const auditRatio = user.auditRatio
  const projects = userQuery.data.projects
  main.innerHTML += renderModule(module_xp, module_level, transactions, auditRatio, projects)
  
  //this should render piscine go but works for piscine one for now

  // const go_xp = user.totalGoXp.aggregate.sum.amount
  // const go_level = user.piscineGo_level[0].level
  // const go_transaction = userQuery.data.piscineGo_result
  // main.innerHTML += renderGo(go_xp, go_level, go_transaction)
  
  
  //functio to render piscine js
  const js_xp = user.totalJsXp.aggregate.sum.amount
  const js_level = user.piscineJs_level[0].level
  const js_transaction = userQuery.data.piscineJs_result
  main.innerHTML += renderJs(js_xp, js_level, js_transaction)
 
  //function render skills
  const skills = userQuery.data.skills
  const charts = renderSkills(skills)
  main.appendChild(charts)

}

function userData(user) {
  return `
    <div class="user-data">
        <div class="name">  </span>
            <span class="welcome"> Welcome ${user.firstName} ${user.lastName} </span>
            <span class="campus"> Campus: ${user.campus} </span>
            <span class="email"> ${user.email} </span>
        </div>
    </div>

    `
}

function renderModule(xp, level, transactions, ratio, projects) {
  let xpDisplay;
  if (xp >= 1000000) {  
    xpDisplay = `${(Number(xp) / 1000000).toFixed(1)} MB`;
  } else if (xp >= 1000) {  
    xpDisplay = `${(Number(xp) / 1000).toFixed(0)} KB`;
  } else {
    xpDisplay = `${xp} bytes`;
  }
  return `
  <span class="main-title"> Module </span>
    <div class="module">
        <div class="xp main">
        <span class="title">Total xp</span>
            <div class="kb">${xpDisplay} </div>
        </div>
        <div class="level main">
        <span class="title">Your module level </span> 
            <div class="module-level"> ${level} </div>
        </div>
        <div class="ratio main"> 
        <span class="title">Your Audit Ratio </span>
            <div class="module-ratio"> ${Number(ratio).toFixed(1)} </div>
        </div>
        <div class="transactions">
          <span class="title">Xp progression</span> 
            ${createLineGraph(transactions)}
        </div> 
        <div class="projects"> 
          <span class="title">Module projects </span>
            ${sortProjects(projects)}
        </div>
    </div> 
`
}

//removing go for now(should use one function to render both piscines)

// function renderGo(xp, level, transaction) {
//   const data = transaction.map(project => flattenObject(project))
//   const nameMap = data.reduce((acc, obj) => {
//     const name = obj.name
//     acc[name] = (acc[name] || 0) + 1
//     return acc
//   }, {})

//   let xpDisplay;
//   if (xp >= 1000000) {  
//     xpDisplay = `${(Number(xp) / 1000000).toFixed(1)} MB`;
//   } else if (xp >= 1000) {  
//     xpDisplay = `${(Number(xp) / 1000).toFixed(0)} KB`;
//   } else {
//     xpDisplay = `${xp} bytes`;
//   }
//   return `
//   <span class="main-title">Piscine Go</span>
//   <div class="piscine go"> 
//     <div class="xp side"> 
//       <span class="title"> Total kb </span> 
//       <div> ${xpDisplay}</div>
//     </div>
//     <div class="level side">
//       <span class="title"> Level </span>
//       <div>${level} </div>
//     </div>
//     <div class="exercise">
//     <span class="title">Piscine Go exercises </span>
//       ${renderExercise(nameMap)}
//     </div>
//     <div class="chart"> 
//       <span class="title"> Exercise pass rate </span>
//       ${generatePieChart(data)}
//     </div>
//   </div>`

// }

function renderJs(xp, level, transaction) {
  const data = transaction.map(project => flattenObject(project))
  const nameMap = data.reduce((acc, obj) => {
    const name = obj.name
    acc[name] = (acc[name] || 0) + 1
    return acc
  }, {})

  let xpDisplay;
  if (xp >= 1000000) {  
    xpDisplay = `${(Number(xp) / 1000000).toFixed(1)} MB`;
  } else if (xp >= 1000) {  
    xpDisplay = `${(Number(xp) / 1000).toFixed(0)} KB`;
  } else {
    xpDisplay = `${xp} bytes`;
  }
  
  return `
  <span class="main-title">Piscine js</span>
  <div class="piscine js"> 
    <div class="xp side">
      <span class="title"> Total kb </span> 
      <div> ${xpDisplay} </div> 
      </div>
    <div class="level side"> 
      <span class="title"> level </span> 
      <div> ${level} </div> 
    </div>
    <div class="exercise">
      <span class="title">Piscine js exercises </span>
      ${renderExercise(nameMap)}
    </div>
    <div class="chart">
      <span class="title">Exercise pass rate </span>
      ${generatePieChart(data)}
    </div>
  </div>`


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
                <span class="label"> Project: </span><span class="data">${project.name} </span>
                <span class="label"> CreatedAt: </span><span class="data">${project.createdAt}</span>
                <span class="label"> UpdatedAt: </span><span class="data">${project.updatedAt}</span>
                <span class="label"> Grade: </span><span class="data">${project.grade.toFixed(1)}</span>
            </div>`).join('')}
    `
}


//helper function for flattening data

function formatDateString(dateString) {
  const date = new Date(dateString)

  const optionsDate = { month: 'short', day: 'numeric', year: 'numeric' }
  const formattedDate = date.toLocaleDateString('en-US', optionsDate)

  const optionsTime = { hour: 'numeric', minute: '2-digit', hour12: true }
  const formattedTime = date.toLocaleTimeString('en-US', optionsTime).toLowerCase()

  return `${formattedDate} at ${formattedTime}`
}




function renderSkills(data) {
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
   
   // Create a container element for both charts.
   const container = document.createElement("div");
   container.className = "chart-container";
   
   const techDiv = document.createElement("div");
   techDiv.className = "radar"
   techDiv.innerHTML += `<div class="chart-title"> Tech skills </div>`
   techDiv.innerHTML += drawRadarChart(
     techSkills, { maxValue: 100, width: 280, height: 300, extraMargin: 50 }
   );
   
   const techDiv2 = document.createElement("div");
   techDiv2.className = "radar"
   techDiv2.innerHTML += `<div class="chart-title"> Technologies </div>`
   techDiv2.innerHTML += drawRadarChart(
     technologies, { maxValue: 100, width: 280, height: 300, extraMargin: 50 }
   );
   
   container.appendChild(techDiv);
   container.appendChild(techDiv2);
   
   return container
  }

function renderExercise(data) {
  return `
    ${Object.entries(data).map(([key, value]) => ` 
      <div class="quest">  
      <span class="exe-name label"> Exercise: </span> <span class="data">${key}</span>  
      <span class="label">Attempts: </span> <span class="data">${value}</span>
      </div>`).join('')}
  `
}