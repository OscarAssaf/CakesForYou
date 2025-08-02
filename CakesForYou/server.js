const adminName='oscar'
adminPassword= '$2b$12$53QunGbSETz.EP/Os7enweexVbsc9fpZ85UY3MuP83zIoFEBk..Wq'

//------------------------
//LOGIN PASSWORD FOR Teacher
//------------------------

//const adminPassword='1234'



const express=require('express')
const { engine }=require('express-handlebars')
const sqlite3=require('sqlite3')
const session=require('express-session')
const connectSqlite3=require('connect-sqlite3')


//port
const port = 8080



// application


const app=express()

//---BCrypt----

const bcrypt=require('bcrypt')

const saltRonuds = 12


// express
app.use(express.static('public'))  
app.use(express.urlencoded({ extended: true }))



// view

app.engine('handlebars', engine()) 
app.set('view engine', 'handlebars') 
app.set('views', './myviews')  


    
app.engine('handlebars', engine({
    helpers: {
        eq: (a, b) => a === b
    }
}));


//Database:
const dbFile='cakes.db'
db=new sqlite3.Database(dbFile)

// Sessions
const SQLiteStore = connectSqlite3(session)

app.use(session({
    store: new SQLiteStore({db: "sesson-db.db"}),
"saveUninitialized": false,
"resave": false,
"secret":"This!Is@My#Secret¤Sentence%12345"
}))

app.use(function(req,res,next){
    console.log("Session passed to response locals...")
    res.locals.session = req.session;
    next();
});

//more database


function initTableCustomers(mydb) {

    mydb.run("DROP TABLE IF EXISTS customers", (error) => {
        if (error) {
            console.log("ERROR dropping 'customers' table: ", error);
        } else {
            console.log("---> Table 'customers' dropped (if it existed). Re-creating the table now.");
        }

      
        const customers = [
            { cuName: "John Blick", cuEmail: "john.B@hotmail.com", cuOrderDate: "2023-09-01", favorite_cake_id: 1 },
            { cuName: "Jane Smith", cuEmail: "jane.smith@outlook.com", cuOrderDate: "2023-09-05", favorite_cake_id: 2 },
            { cuName: "Alice Johnson", cuEmail: "alice.johnson@gmail.com", cuOrderDate: "2023-09-10", favorite_cake_id: 3 },
            { cuName: "Bob Brown", cuEmail: "bob.brown@icloud.com", cuOrderDate: "2023-09-15", favorite_cake_id: 4 },
            { cuName: "Charlie Green", cuEmail: "charlie.green@hotmail.se", cuOrderDate: "2023-09-20", favorite_cake_id: 5 },
            { cuName: "Ella Rose", cuEmail: "ella.rose@yahoo.com", cuOrderDate: "2023-09-25", favorite_cake_id: 6 },
        { cuName: "Liam Turner", cuEmail: "liam.turner@gmail.com", cuOrderDate: "2023-09-30", favorite_cake_id: 7 },
        { cuName: "Sophia King", cuEmail: "sophia.king@outlook.com", cuOrderDate: "2023-10-05", favorite_cake_id: 8 },
        { cuName: "Mason Scott", cuEmail: "mason.scott@icloud.com", cuOrderDate: "2023-10-10", favorite_cake_id: 9 },
        ];

        mydb.run("CREATE TABLE IF NOT EXISTS customers (cuID INTEGER PRIMARY KEY AUTOINCREMENT, cuName TEXT NOT NULL, cuEmail TEXT NOT NULL, cuOrderDate TEXT NOT NULL, favorite_cake_id INTEGER)", (error) => {
            if (error) {
                console.log("ERROR creating 'customers' table: ", error);
            } else {
                console.log("---> Table 'customers' created");

                mydb.get("SELECT COUNT(*) AS count FROM customers", (error, row) => {
                    if (error) {
                        console.log("ERROR checking 'customers' table: ", error);
                    } else if (row.count === 0) {
                        console.log("---> Table is empty. Populating initial data.");
                        customers.forEach((customer) => {
                            mydb.run("INSERT INTO customers (cuName, cuEmail, cuOrderDate, favorite_cake_id) VALUES (?, ?, ?, ?)",
                                [customer.cuName, customer.cuEmail, customer.cuOrderDate, customer.favorite_cake_id],
                                (error) => {
                                    if (error) {
                                        console.log("ERROR inserting customer: ", error);
                                    } else {
                                        console.log(`Customer ${customer.cuName} added to customers table!`);
                                    }
                                });
                        });
                    } else {
                        console.log("---> Table already contains customers. Skipping initial data insertion.");
                    }
                });
            }
        });
    });
}


function initTableCakes(mydb) {
    const cakes = [
        {"name":"Chocolate Delight", "desc":"A rich and moist chocolate cake with layers of ganache.", "price": 25.99, "type":"Chocolate", "img": "/img/chocolate.png"},
        {"name":"Strawberry Dream", "desc":"A fruity cake with fresh strawberries and whipped cream.", "price": 22.50, "type":"Fruit", "img": "/img/strawberry.png"},
        {"name":"Lemon Zest", "desc":"A tangy lemon cake topped with a light glaze.", "price": 20.00, "type":"Citrus", "img": "/img/lemon.png"},
        {"name":"Vanilla Classic", "desc":"A classic vanilla sponge cake with buttercream frosting.", "price": 18.75, "type":"Classic", "img": "/img/vanilla.png"},
        {"name":"Red Velvet", "desc":"A velvety red velvet cake with cream cheese frosting.", "price": 28.50, "type":"Velvet", "img": "/img/redvelvet.png"},
        {"name":"Carrot Cake ", "desc":"A spiced carrot cake with walnuts and cream cheese frosting.", "price": 23.00, "type":"Vegetable", "img": "/img/carrot.png"},
        { "name":"Tiramisu Treat", "desc":"A classic Italian dessert with coffee and mascarpone cheese.", "price": 26.00, "type":"Dessert", "img": "/img/tiramisu.png"},
        {"name":"Peach Blossom", "desc":"A soft cake with fresh peaches and cream.", "price": 22.75, "type":"Fruit", "img": "/img/peach.png"},
        {"name":"Chocolate Mint", "desc":"A rich chocolate cake with mint-flavored frosting.", "price": 27.00, "type":"Chocolate", "img": "/img/chocolate-mint.png"},
    ];


    mydb.get("SELECT name FROM sqlite_master WHERE type='table' AND name='cakes'", (error, row) => {
        if (error) {
            console.log("ERROR: ", error);
        } else if (row === undefined) { 
            console.log("---> Table 'cakes' does not exist. Creating table and populating it.");
            
            mydb.run("CREATE TABLE cakes (cid INTEGER PRIMARY KEY AUTOINCREMENT, cname TEXT NOT NULL, cdesc TEXT NOT NULL, cprice REAL NOT NULL, ctype TEXT NOT NULL, cimg TEXT)", (error) => {
                if (error) {
                    console.log("ERROR: ", error);
                } else {
                    console.log("---> Table 'cakes' created");
                    cakes.forEach((oneCake) => {
                        mydb.run("INSERT INTO cakes (cname, cdesc, cprice, ctype, cimg) VALUES (?,?,?,?,?)", 
                            [oneCake.name, oneCake.desc, oneCake.price, oneCake.type, oneCake.img], (error) => {
                            if (error) {
                                console.log("ERROR: ", error);
                            } else {
                                console.log("Cake added to the cakes table!");
                            }
                        });
                    });
                }
            });
        } else {
            console.log("---> Table 'cakes' already exists. No need to recreate.");
        }
    });
}



// Routes

app.get('/', (req, res) => { 
        const model={
            isLoggedIn: req.session.isLoggedIn,
            name: req.session.name,
            isAdmin: req.session.isAdmin
        }
    console.log("--> Home model:"+JSON.stringify(model))
    res.render('home.handlebars', model)
    console.log("inside Home!")
})

app.get('/cake/new', function(req, res) {
    if (req.session.isAdmin) {
        res.render('cake-new.handlebars');
    } else {
        res.redirect('/login');
    }
});

app.get('/cake/modify/:cid', function(req, res) {
    if (req.session.isAdmin) {
        const id = req.params.cid;
        db.get("SELECT * FROM cakes WHERE cid=?", [id], (error, theCake) => {
            if (error) {
                console.log("ERROR: ", error);
                res.redirect('/cakes');
            } else {
                const model = { cake: theCake };
                res.render('cake-new.handlebars', model);
            }
        });
    } else {
        res.redirect('/login');
    }
});

app.post('/cake/modify/:cid', function(req, res) {
    if (req.session.isAdmin) {
        const id = req.params.cid;
        const name = req.body.cname;
        const type = req.body.ctype;
        const desc = req.body.cdesc;
        const price = req.body.cprice;
        const url = req.body.curl;

        db.run(`UPDATE cakes SET cname=?, ctype=?, cdesc=?, cprice=?, cimg=? WHERE cid=?`, 
            [name, type, desc, price, url, id], (error) => {
            if (error) {
                console.log("ERROR: ", error);
            }
            res.redirect('/cakes');
        });
    } else {
        res.redirect('/login');
    }
});


app.post('/cake/new', function(req, res) {
    if (req.session.isAdmin) {
        const name = req.body.cname;
        const type = req.body.ctype;
        const desc = req.body.cdesc;
        const price = req.body.cprice;
        const url = req.body.curl;

        db.run("INSERT INTO cakes (cname, cdesc, cprice, ctype, cimg) VALUES (?,?,?,?,?)", 
            [name, desc, price, type, url], (error) => {
            if (error) {
                console.log("ERROR: ", error);
            } else {
                console.log("Cake added to the cakes table!");
            }
            res.redirect('/cakes');
        });
    } else {
        res.redirect('/login');
    }
});


app.get('/cake/:cakeid', function(req,res){
    db.get("SELECT * FROM cakes WHERE cid=?", [req.params.cakeid], (error, theCake) =>{
        if(error) {
            console.log("ERROR: ", error) 
        } else{
            const model={
                cake: theCake
            }
            res.render('cake.handlebars', model)
        }
    })
})




app.get('/cake/delete/:cakeid', function(req, res) {
    if (req.session.isAdmin) {
        db.run("DELETE FROM cakes WHERE cid=?", [req.params.cakeid], (error, theCake) => {
            if (error) {
                console.log("Error: ", error);
            } else {
                console.log('The cake ' + req.params.cakeid + ' has been deleted...');
                res.redirect('/cakes');
            }
        });
    } else {
        res.redirect('/login');
    }
});



app.get('/cakes', (req, res) => {
    db.all("SELECT * FROM cakes", (error, listOfCakes) => { 
        if (error) {
            console.log("ERROR: ", error);
        } else {
            console.log("List of Cakes: ", listOfCakes); 
            const model = { cakes: listOfCakes }; 
            res.render('cakes.handlebars', model);
        }
    });
});

app.get('/customers', (req, res) => {
    if (req.session.isAdmin) {
        const page = parseInt(req.query.page) || 1;
        const limit = 3; 
        const offset = (page - 1) * limit; 


        const query = `
            SELECT customers.cuID, customers.cuName, customers.cuEmail, customers.cuOrderDate, 
                   cakes.cdesc AS cakeDescription, cakes.cprice AS cakePrice
            FROM customers
            INNER JOIN cakes ON customers.favorite_cake_id = cakes.cid
            LIMIT ? OFFSET ?
        `;

        db.all(query, [limit, offset], (err, rows) => {
            if (err) {
                console.error('Error fetching paginated customer data:', err);
                return res.status(500).send('An error occurred');
            }

          
            db.get("SELECT COUNT(*) AS total FROM customers", (error, result) => {
                if (error) {
                    console.error("Error counting total customers:", error);
                    return res.status(500).send('An error occurred');
                }

                const totalItems = result.total; 
                const totalPages = Math.ceil(totalItems / limit); 

                const model = {
                    customersCakes: rows, 
                    customers: rows, 
                    page,
                    nextPage: page < totalPages ? page + 1 : null, 
                    prevPage: page > 1 ? page - 1 : null, 
                    totalPages,
                };

                res.render('customers.handlebars', model); 
            });
        });
    } else {
        res.redirect('/login');
    }
});



app.get('/contact', (req, res) =>{
    res.render('contact.handlebars')
})

app.get('/about', (req, res) =>{
    res.render('about.handlebars')
})


//Admin login


app.get('/login', (req, res) => {
    res.render('login.handlebars')
})

app.post('/login', (req,res) => {
    const username = req.body.username
    const password = req.body.password

    if(!username || !password){

        
    
        model = {error: "Username and password are required", message: ""}

        return res.status(400).send('Username and password are required');
    }
    if (username==adminName){
        console.log('The username is the admin one!')
        
        bcrypt.compare(password, adminPassword, (err,result) => {
            if(err){
                const model={error:" Error while comparing passwords:" + err, message:""}
                res.render('login.handlebars', model);
            }
        
            if(result){
                console.log('The password is the admin one!')
                req.session.isAdmin = true
                req.session.isLoggedIn = true
                req.session.name = username
                console.log("Session information:" + JSON.stringify(req.session))
                res.redirect("/")
            }
            else{
                const model={error: "Sorry, the password is incorrect", message:""}
        
                res.status(400).render('login.handlebars', model);
            }
        });
    } else{
        const model={error:`Sorry, the username ${username} is not correct...`, message: ""}
        res.status(400).render('login.handlebars', model);
        }
})

app.get('/logout', (req,res) =>{ 
    req.session.destroy( (err) => { 
        if (err) {
        console.log("Error while desotrying the session: ", err)
        } else{
            console.log('logged out...')
            res.redirect('/')
        }
    })
})


//error messages

// 404 not found

app.use(function(req,res) {
    res.status(404).render('404.handlebars');
})



// 500 ERROR

app.use(function(err,req,res,next){
    console.error(err.stack);
    res.status(500).render('500');
})





// listen




db.all('SELECT * FROM cakes', (err, rows) => {
    if (err) {
        console.error('Error fetching cakes:', err);
    } else {
        console.log('Cakes retrieved:', rows);
    }
});


app.listen(port, () => {

    console.log('Creating and populating table skills');
    initTableCustomers(db); 
    console.log('Creating and populating table cakes');
    initTableCakes(db);
    console.log('Server up and listening on port ' + port + '...');
});
