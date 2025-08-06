let Table = setInterval(() => {
    const rows = document.querySelectorAll(".table-auto");
    console.log("Row count:", rows.length);

    if (rows.length > 0) {
        console.log(rows[0])
        clearInterval(Table); 
    }
}, 500);