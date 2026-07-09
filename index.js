const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express=require("express");
const path=require("path");
const app= express();
app.set("view engine","ejs");
app.set("views",path.join(__dirname, "/views"));
const methodOverride = require("method-override");
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
// Create the connection to database
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password:"12345"
});
// inserting new data
// let q= "INSERT INTO user (id,username,email,password)VALUES ?";
// let users=[
//   ["123a","123_usernamed","aaabc@gmail.com","12345k"],
//   ["125b","124_usernamec","bcd@gmail.com","1234"],
//   ];
// inserting bulk data using faker.

let getRandomUser=()=> {
  return [
   faker.string.uuid() ,   //faker.number.int({ min: 1, max: 1000000 }),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};
// let data=[];
// for(let i=0;i<=100;i++){
//   data.push(getRandomUser());    //100 fake user
// }

// try{
// connection.query(q,[data],(err,result)=>{
// if(err) throw err;
// console.log(result);
// });
// }catch(err){
//   console.log(err);
// }
  
// connection.end();
// home route
app.get("/",(req,res)=>{
  let q='SELECT count(*)FROM user';
  try{
    connection.query(q,(err,result)=>{
      if(err) throw(err);
      console.log(result);
      let count=result[0] ['count(*)' ];
      res.render("home.ejs",{count});
    })
  }catch(err){
    console.log(err);
    res.send("some error in database");
  }
});
// show users
app.get("/users",(req,res)=>{
  let q= `select * from user`;
  try{
  connection.query(q,(err,users)=>{
    if(err) throw err;
    // console.log(result);
    // res.send(result);
    res.render("showusers.ejs",{users});
  });
 } catch(err){
  console.log(err);
  res.send("some error in db");
 }
});
// edit routes
app.get("/users/:id/edit",(req,res)=>{
  let {id}= req.params;
  let q= `select * from user where id='${id}'`;
  try{
    connection.query(q,(err,result)=>{
      if(err) throw err;
      let users=result[0];
      res.render("edit.ejs",{users});
    });
  }catch(err){
    console.log(err);
    res.send("some error in database");
  }
});
// update routes
app.patch("/users/:id",(req,res)=>{
  let{id}=req.params;
  let {password: formPass, username:newUsername}=req.body;
  let q= `Select * from user Where id =${id}`;
  try{
    connection.query(q,(err,result)=>{
      if(err) throw err;
      let user=result[0];
      if(formPass!=user.password){
        res.send("wrong password");
        console.log(formPass);
      }
      else{
        let q2=`update user SET username ='${newUsername}' where id ='${id}'`;
        connection.query(q2,(err,result)=>{
         if(err) throw err;
         res.redirect("/users");
         console.log(q2);
        });
      };
    });
  }catch(err){
    console.log(err);
    res.send("some err in db");

  }
});
// delete routes
app.delete("/users/:id/delete",(req,res)=>{
  let{id}=req.params;
  let{ formPass:password}=req.body;
  let q=`select * from user where id ='${id}'`;
  try{
    connection.query(q,(err,result)=>{
      if(err) throw err;
      let user=result[0];
      if(password!=user.password){
        res.send("wrong password");
        console.log(result);
      }else{
      let q1 = `DELETE FROM user WHERE id='${id}'`;
       connection.query(q1,(err,result)=>{
      if(err) throw err;
      res.redirect("/users");
    });
  }
});
  }catch(err){
    console.log("err");
    res.send("some error in db");
  }
      
});
app.listen(8080,()=>{
  console.log("server is listining port 8080");
});

