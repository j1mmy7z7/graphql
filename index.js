import { authorize } from "./js/auth.mjs";

document.addEventListener('DOMContentLoaded', async () => {
    const bear_token = await authorize()
    // localStorage.setItem("bear", bear_token)
    // const token = bear_token ? localStorage.getItem("bear"): bear_token

    const query = `
    {
        user {
          id
          login
          campus
          auditRatio
          email
          firstName
          lastName
        }

        transaction (where: { _and: [ { type: { _eq: "xp" }}, { eventId: { _eq: 75}} ] }) {
            id 	
            type 	
            amount
            createdAt
            userId 	
            object{
                name
            }
        }
    }`

    let data
    const response = await fetch("https://learn.zone01kisumu.ke/api/graphql-engine/v1/graphql", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${bear_token}`
        },
        body: JSON.stringify({ query })
    })

    if (response.status !== 200) {
        data = await response.json()
        console.log(`The issue is ${data}`)
    } else {
        data = await response.json()
        console.log("the data is ", data)
    }



})