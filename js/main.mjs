export function main(userQuery) {
    const main = document.querySelector('.content')
    console.log(userQuery)
    const user = userQuery.data.userData[0]
    main.innerHTML += userData(user)

    //function render skills
    const skills = userQuery.data.skills.module_level 
    renderSkills(skills)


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
    renderGo(go_xp, go_level, go_transaction)


    //functio to render piscine js
    const js_xp = user.totalJsXp.aggregate.sum.amount
    const js_level = user.piscineJs_level[0].level
    const js_transaction = userQuery.data.piscineJs_result
    renderJs(js_xp, js_level, js_transaction)
}

function userData(user) {
    return`
    <div class="user-data">
        <div class="name">  </span>
            <span> Welcome ${user.firstName} ${user.lastName} </span>
            <span> ${user.email} </span>
            <span> Campus: ${user.campus} </span>
        </div>
    </div>

    `
}

function renderModule(xp, level, transactions, ratio, projects){
return `
    <div class="module">
        <div class="xp">
            ${Math.round(Number(xp)/1000)}
        </div>
        <div class="level module"> 
            Level: ${level}
        </div>
        <div class="ratio"> 
            audit ratio: ${Number(ratio).toFixed(1)}
        </div>
        <div class="transactions"> 
            //transation svg comes here baby
        </div> 

        <div class="projects"> 
            ${sortProjects(projects)}
        </div>
    </div> 
`
}

function renderGo(xp , level , transaction) {

}

function renderJs(xp, level, transaction) {

}

function renderSkills(skills) {

}

function sortProjects(projects) {
    const flat = projects.map(project => flattenObject(project))
    flat.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
    flat.forEach(project => {
        project.createdAt = formatDateString(project.createdAt)
        project.updatedAt = formatDateString(project.updatedAt)
    })
    console.log("this is the data ", flat)
    return `
    <div class="grade-table"> 
        ${flat.map(project => `
            <div class="project"> 
                <span>${project.name} </span>
                <span> CreatedAt: ${project.createdAt}</span>
                <span> UpdatedAt: ${project.updatedAt}</span>
                <span> Grade: ${project.grade}</span>
            </div>`)}
    </div>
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
  