import { authorize } from "./js/auth.mjs";

document.addEventListener('DOMContentLoaded', async () => {
    const bear_token =  await authorize()
    console.log(bear_token)
})