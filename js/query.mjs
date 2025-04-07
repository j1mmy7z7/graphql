export const query = `
    {
  userData: user {
    login
    firstName
    lastName
    campus
    email
    auditRatio
    
    #module level
    module_level:events(where:{eventId:{_eq:75}}){
      level
    }
    #piscine go level
    piscineGo_level:events(where:{eventId:{_eq:5}}){
      level
    } 
    #piscine js level
    piscineJs_level: events(where:{eventId:{_eq:83}}){
      level
    }
    #total xp for the module
    totalModuleXp: transactions_aggregate(where:{type:{_eq:"xp"},eventId:{_eq:75}}){
   		aggregate{
     			sum{
       				amount
     				}
   			}
 			}
    #total xp for the go piscine
    totalGoXp: transactions_aggregate(where:{type:{_eq:"xp"},eventId:{_eq:5}}){
   		aggregate{
     			sum{
       				amount
     				}
   			}
 			}
    #total xp for the js piscine
    totalJsXp: transactions_aggregate(where:{type:{_eq:"xp"},eventId:{_eq:83}}){
   		aggregate{
     			sum{
       				amount
     				}
   			}
 			}
  }
  
  
   # all the skills 
   skills: transaction(order_by:{type:asc,amount:desc}distinct_on:[type],where:{eventId:{_eq:75} _and: {type:{_like:"skill_%"}}}){
       type
       amount
     }
  
  #completed projects
  projects:progress(where: { 
    _and: [
      { eventId: { _eq: 75 } },
      { object: { type: { _eq: "project" } } },
      { grade: { _gt: 1 } }
    ]
  }
  distinct_on:objectId  
  ) {
    grade
    createdAt
    updatedAt 	
    object{
      name
    }
  }
  
  #transcations for the module
  module_transactions:transaction(where : { eventId: {_eq: 75} _and: {type : {_eq : "xp"}}}){
    amount
    createdAt
    object{
      name
      type
    }
  }
  
  
  #results for piscine js
  piscineJs_result:result (where: { 
    _and: [
      { eventId: { _eq: 83 } },
      { object: { type: { _neq: "piscine" } } }
    ]
  }){
	grade
	object{
		name
		type
		}
	}
}

`
// initial query for piscine go
//this query works for piscine one


// #results for pisicne go
// 	piscineGo_result:result (where: { 
//     _and: [
//       { eventId: { _eq: 5 } },
//       { object: { type: { _neq: "piscine" } } }
//     ]
//   }){
// 	grade
// 	object{
// 		name
// 		type
// 		}
// 	}
  