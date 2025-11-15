// src/db.ts
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
let dbPromise: Promise<SQLiteDatabase> | null = null;
export const getDB = (): Promise<SQLiteDatabase> => {
    if (dbPromise) {
        return dbPromise;
    }
    dbPromise = openDatabaseAsync("grocery.db");
    return dbPromise;
};
export const initDB = async () => {
    const db = await getDB();
    console.log("Khởi tạo database...");
    try {
        await db.withTransactionAsync(async () => {
            await db.execAsync(
                `CREATE TABLE IF NOT EXISTS grocery_items (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    quantity INTEGER DEFAULT 1,
                    category TEXT,
                    bought INTEGER DEFAULT 0,
                    created_at INTEGER NOT NULL
                );`
            );
            const result = await db.getFirstAsync<{ count: number }>(
                "SELECT COUNT(*) as count FROM grocery_items"
            );
            const count = result?.count ?? 0;
            console.log(`Số lượng item hiện có: ${count}`);
            if (count === 0) {
                console.log("Bảng trống, tiến hành seed dữ liệu mẫu...");
                const now = Date.now();
                const insertStmt = await db.prepareAsync(
                    "INSERT INTO grocery_items (name, quantity, category, bought, created_at) VALUES (?, ?, ?, ?, ?)"
                );
                try {
                    await insertStmt.executeAsync("Sữa tươi", 2, "Đồ uống", 0, now - 20000);
                    await insertStmt.executeAsync("Trứng gà", 12, "Thực phẩm", 0, now - 10000);
                    await insertStmt.executeAsync("Bánh mì", 1, "Bánh", 1, now);
                    console.log("Seed dữ liệu thành công!");
                } finally {
                    await insertStmt.finalizeAsync();
                }
            }
        });
        console.log("Khởi tạo database hoàn tất.");
    } catch (error) {
        console.error("Lỗi khi khởi tạo DB:", error);
    }
};
export const getAllItems = async () => {
    const db = await getDB();
    return await db.getAllAsync("SELECT * FROM grocery_items ORDER BY created_at DESC");
};
export const insertItem = async (name: string, quantity: number, category: string) => {
    const db = await getDB();
    const now = Date.now();
    const stmt = await db.prepareAsync(
        "INSERT INTO grocery_items (name, quantity, category, bought, created_at) VALUES (?, ?, ?, 0, ?)"
    );
    try {
        await stmt.executeAsync(name, quantity, category, now);
    } finally {
        await stmt.finalizeAsync();
    }
};
export const updateItem = async (id: number, name: string, quantity: number, category: string) => {
    const db = await getDB();
    const stmt = await db.prepareAsync(
        "UPDATE grocery_items SET name = ?, quantity = ?, category = ? WHERE id = ?"
    );
    try {
        await stmt.executeAsync(name, quantity, category, id);
    } finally {
        await stmt.finalizeAsync();
    }
};
export const toggleBought = async (id: number, bought: number) => {
    const db = await getDB();
    const stmt = await db.prepareAsync("UPDATE grocery_items SET bought = ? WHERE id = ?");
    try {
        await stmt.executeAsync(bought === 0 ? 1 : 0, id);
    } finally {
        await stmt.finalizeAsync();
    }
};
export const deleteItem = async (id: number) => {
    const db = await getDB();
    const stmt = await db.prepareAsync("DELETE FROM grocery_items WHERE id = ?");
    try {
        await stmt.executeAsync(id);
    } finally {
        await stmt.finalizeAsync();
    }
};
