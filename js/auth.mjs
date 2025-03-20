export async function authorize() {
    const url = `https://learn.zone01kisumu.ke/api/auth/signin`
    const username = `jmuchiri`
    const password = `Gr33ndew@ld`
    try {
    const response = await fetch(url, {
        method: 'POST', 
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${btoa(username + ':' + password)}` 
        },
        body: JSON.stringify({username: username , password: password})
      })
      let data
      if (response.status === 200 ) {
        data = await response.json()
      } else {
        data = await response.json()
        console.log("the password or username is wrong")
        console.log(`this is the data: ${data}`)
      }
      return data
    } catch (error) {
        console.error(error)
    }
}