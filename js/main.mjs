export function main(userQuery) {
    const main = document.querySelector('.content')
    console.log(userQuery)
    main.innerHTML += userData(userQuery.data.userData[0])

    //function render skills


    //function to render module stuff


    //function to render piscine go


    //functio to render piscine js
}

function userData(user) {
    return`
    <div class="user-data">
        <div class="name">  </span>
            <span> Welcome ${user.firstName} ${user.lastName} </span>
            <span> ${user.email} </span>
            <span> ${user.campus} </span>
        </div>
    </div>

    `
}

function renderModule(xp, level, kilobyte, transactions){

}

function renderG0(xp , level , transaction) {

}

function renderJs(xp, level, transaction) {

}

function renderSkills() {
    
}