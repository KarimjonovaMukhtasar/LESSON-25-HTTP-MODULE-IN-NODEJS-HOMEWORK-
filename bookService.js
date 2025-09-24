/*
Loyiha nomi: Book Service Texnologiyalar: Node.js (core http), fs moduli (fayl bilan ishlash), 
JSON fayl (ma’lumotlar bazasi o‘rnida) Maqsad: 
Kitoblar ustida CRUD (Create, Read, Update, Delete) operatsiyalarini bajaruvchi oddiy RESTful API yaratish.
🎯 Vazifalar
1. Kitob modeli
Har bir kitob quyidagi xususiyatlarga ega bo‘ladi:
id – noyob identifikator (string, Math.random().toString(36).substr(2, 9) orqali yaratiladi)
title – kitob nomi (string, majburiy)
author – muallif ismi (string, majburiy)
year – nashr yili (number, majburiy)
// 4. Xatoliklarni boshqarish
// Agar foydalanuvchi title, author yoki year ni yubormasa → 400 Bad Request
// Agar id bo‘yicha kitob topilmasa → 404 Not Found
// Agar serverda ichki xato bo‘lsa → 500 Internal Server Error
// 5. Qo‘shimcha talablar
// Faqat Node.js core http va fs moduli ishlatiladi.
// Har bir endpoint JSON formatda javob qaytaradi.
// Kod oddiy va o‘quvchilar tushunadigan darajada bo‘lishi kerak.
// Axios orqali test qilib ko‘rish mumkin.
// ✅ Natija
// O‘quvchi http://localhost:3000/books API endpointlariga so‘rov yuborib, 
// kitoblarni qo‘shishi, ko‘rishi, yangilashi va o‘chirishi mumkin.
// Barcha ma’lumotlar books.json faylida saqlanadi.
*/
// 2. API Endpointlari
// STEP 1
// 📌 GET /books
// Barcha kitoblarni qaytaradi.
// Javob:
// [
//   { "id": "abc123", "title": "Node.js Asoslari", "author": "John Doe", "year": 2024 }
// ]
import http from "node:http"
import { getAll } from "./database.js"
import { findOne } from "./database.js"
import { saveData } from "./database.js"
import { update } from "./database.js"
import { deleteOne } from "./database.js"
const server = http.createServer(async (req, res) => {
    const method = req.method.toLowerCase()
    const url = req.url

    if (method === "get" && url === "/books") {
        const books = await getAll()
        res.writeHead(200, { "content-type": "application/json" })
        res.write(JSON.stringify(books))
        res.end()
    }
    // STEP 2
    // 📌 GET /books/:id
    // Berilgan id bo‘yicha kitobni qaytaradi.
    // Topilmasa, 404 Not Found qaytariladi:
    // { "message": "Kitob topilmadi" }

    else if (method === "get" && url.startsWith("/books/")) {
        const id = String(url.split("/")[2].trim())
        const searchedBook = await findOne(id)
        if (searchedBook !== null) {
            res.writeHead(200, { "content-type": "application/json" })
            res.write(JSON.stringify(searchedBook))
            res.end()
        }
        else {
            res.writeHead(404, { "content-type": "application/json" })
            res.write(JSON.stringify({ error: "BAD REQUEST, CHECK AGAIN" }))
            res.end()
            return
        }
    }
    // STEP 3
    // 📌 POST /books
    // Yangi kitob qo‘shadi.
    // Kiruvchi body (JSON):
    // { "title": "Node.js", "author": "John Doe", "year": 2024 }
    // Javob (201 Created):
    // { "id": "xyz789", "title": "Node.js", "author": "John Doe", "year": 2024 }
    // Agar foydalanuvchi title, author yoki year ni yubormasa → 400 Bad Request
    // Agar id bo‘yicha kitob topilmasa → 404 Not Found
    // Agar serverda ichki xato bo‘lsa → 500 Internal Server Error
    else if (method === "post" && url === "/books") {
        let body = ""
        req.on("data", (chunk) => {
            body += chunk
        })
        req.on("end", async () => {
            try {
                const data = await JSON.parse(body)
                if (!data.hasOwnProperty("title") || !data.hasOwnProperty("author") || !data.hasOwnProperty("year")) {
                    res.writeHead(400, { "content-type": "application/json" })
                    res.write(JSON.stringify({ error: "BAD REQUEST, CHECK ALL PROPERTIES OF A NEW BOOK!" }))
                    res.end()
                    return;
                }
                else if (data.title === null || data.author === null || data.year === null) {
                    res.writeHead(400, { "content-type": "application/json" })
                    res.write(JSON.stringify({ error: "BAD REQUEST, CHECK ALL PROPERTIES OF A NEW BOOK ARE FILLED!!" }))
                    res.end()
                    return;
                }
                else {
                    const books = await saveData(data)
                    res.writeHead(201, { "content-type": "application/json" })
                    res.write(JSON.stringify(books))
                    res.end()
                }
            } catch (err) {
                res.writeHead(400, { "content-type": "application/json" })
                res.write(JSON.stringify({ error: "INVALID JSON FORMAT!" }))
                res.end()
                return;
            }
        })
    }
    //STEP 4
    // 📌 PUT /books/:id
    // Berilgan id bo‘yicha kitobni yangilaydi.
    // Kiruvchi body (JSON):
    // { "title": "Node.js Advanced", "author": "Jane Doe", "year": 2025 }
    // Javob:
    // { "id": "xyz789", "title": "Node.js Advanced", "author": "Jane Doe", "year": 2025 }
    else if (method === "put" && url.startsWith("/books/")) {
        const id = String(url.split("/")[2].trim())
        let body = ""
        req.on("data", (chunk) => {
            body += chunk
        })
        req.on("end", async () => {
            try {
                const data = await JSON.parse(body)
                const books = await update(id, data)
                if (books !== null) {
                    res.writeHead(200, { "content-type": "application/json" })
                    res.write(JSON.stringify(books))
                    res.end()
                }
                else {
                    res.writeHead(404, { "content-type": "application/json" })
                    res.write(JSON.stringify({ error: "NOT FOUND SUCH AN ID NUMBERED BOOK, Sorry!" }))
                    res.end()
                    return;
                }
            } catch (err) {
                res.writeHead(400, { "content-type": "application/json" })
                res.write(JSON.stringify({ error: "INVALID JSON FORMAT!" }))
                res.end()
                return;
            }

        })
    }
    // STEP 5
    // 📌 DELETE /books/:id
    // Berilgan id bo‘yicha kitobni o‘chiradi.
    // Javob:
    // { "message": "Kitob o‘chirildi"}
    else if (method === "delete" && url.startsWith("/books/")) {
        const id = String(url.split("/")[2].trim())
        const DeletingBook = await deleteOne(id)
        if (DeletingBook !== null) {
            res.writeHead(200, {"content-type": "application/json"})
            res.write(JSON.stringify(DeletingBook))
            res.end()
        }
        else {
            res.writeHead(404, { "content-type": "application/json" })
            res.write(JSON.stringify({ error: "NOT FOUND SUCH AN ID NUMBERED BOOK, Sorry!" }))
            res.end()
            return;
        }
    }
    else {
        res.writeHead(404, { "content-type": "application/json" })
        res.write(JSON.stringify({ error: "NOT FOUND SUCH A METHOD, Sorry!" }))
        res.end()
        return;
    }
})
server.listen(3000, () => {
    console.log("Server is running on port 3000")
})







