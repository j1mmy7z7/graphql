import { authorize } from "./js/auth.mjs";
import { query } from "./js/query.mjs";
import { main } from "./js/main.mjs";

document.addEventListener('DOMContentLoaded', async () => {
    const bear_token = await authorize()
    // localStorage.setItem("bear", bear_token)
    // const token = bear_token ? localStorage.getItem("bear"): bear_token


    let data = JSON.parse(localStorage.getItem('fetchedData'));

    if (data) {
        console.log("we retrieved the data from local storage")
        main(data);
    } else {
        try {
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
            }

            localStorage.setItem('fetchedData', JSON.stringify(data));
            main(data)
        } catch (e) {
            console.error(e)
        }
    }


})