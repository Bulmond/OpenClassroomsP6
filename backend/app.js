const express = require("express");
const mongoose = require("mongoose");

const app = express();
mongoose
    .connect(
        "mongodb+srv://lfilipemottaa:qX7ZvFw54QWU0rXf@clusterexo.dkt8mq7.mongodb.net/?retryWrites=true&w=majority&appName=ClusterExo",
        { useNewUrlParser: true, useUnifiedTopology: true }
    )
    .then(() => console.log("Connexion à MongoDB réussie !"))
    .catch(() => console.log("Connexion à MongoDB échouée !"));
app.use(express.json());
app.post("/api/stuff", (req, res, next) => {
    console.log(req.body);
    res.status(201).json({
        message: "Objet crée !",
    });
});
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content, Accept, Content-Type, Authorization"
    );
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, PATCH, OPTIONS"
    );
    next();
});

module.exports = app;
