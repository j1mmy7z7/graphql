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
    renderModule(module_xp, module_level, transactions, auditRatio, projects)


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

}

function renderGo(xp , level , transaction) {

}

function renderJs(xp, level, transaction) {

}

function renderSkills(skills) {

}