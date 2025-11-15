// src/app/index.tsx
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    Pressable,
    SafeAreaView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Button, IconButton, Provider as PaperProvider, useTheme } from "react-native-paper";
import { initDB, getAllItems, insertItem, updateItem, toggleBought, deleteItem } from "../db";
type GroceryItem = {
    id: number;
    name: string;
    quantity: number;
    category: string | null;
    bought: number;
    created_at: number;
};
export default function Index() {
    const theme = useTheme();
    const [items, setItems] = useState<GroceryItem[]>([]);
    const [search, setSearch] = useState("");
    const [modalVisible, setModalVisible] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentItem, setCurrentItem] = useState<GroceryItem | null>(null);
    const [name, setName] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [category, setCategory] = useState("");
    useEffect(() => {
        initDB();
        loadItems();
    }, []);
    const loadItems = async () => {
        const allItems = (await getAllItems()) as GroceryItem[];
        setItems(allItems);
    };
    const filteredItems = items.filter(
        (item) =>
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.category?.toLowerCase().includes(search.toLowerCase())
    );
    const openAddModal = () => {
        setIsEdit(false);
        setName("");
        setQuantity("1");
        setCategory("");
        setModalVisible(true);
    };
    const openEditModal = (item: GroceryItem) => {
        setIsEdit(true);
        setCurrentItem(item);
        setName(item.name);
        setQuantity(item.quantity.toString());
        setCategory(item.category || "");
        setModalVisible(true);
    };
    const saveItem = async () => {
        if (!name.trim()) {
            Alert.alert("Lỗi", "Tên món không được để trống!");
            return;
        }
        const qty = parseInt(quantity) || 1;
        if (isEdit && currentItem) {
            await updateItem(currentItem.id, name, qty, category);
        } else {
            await insertItem(name, qty, category);
        }
        setModalVisible(false);
        loadItems();
    };
    const handleToggleBought = async (id: number, bought: number) => {
        await toggleBought(id, bought);
        loadItems();
    };
    const handleDelete = async (id: number) => {
        await deleteItem(id);
        loadItems();
    };
    const renderItem = ({ item }: { item: GroceryItem }) => (
        <View className="flex-row items-center justify-between p-4 bg-white rounded-lg shadow-md mb-2">
            <TouchableOpacity
                onPress={() => handleToggleBought(item.id, item.bought)}
                className="flex-1"
            >
                <Text
                    className={`text-lg font-bold ${
                        item.bought ? "line-through text-gray-500" : "text-black"
                    }`}
                >
                    {item.name} (x{item.quantity})
                </Text>
                <Text className="text-sm text-gray-600">{item.category || "Không có loại"}</Text>
            </TouchableOpacity>
            <IconButton
                icon={item.bought ? "check-circle" : "circle-outline"}
                iconColor={item.bought ? "green" : "gray"}
                onPress={() => handleToggleBought(item.id, item.bought)}
            />
            <IconButton icon="pencil" iconColor="blue" onPress={() => openEditModal(item)} />
            <IconButton icon="delete" iconColor="red" onPress={() => handleDelete(item.id)} />
        </View>
    );
    return (
        <PaperProvider theme={theme}>
            <SafeAreaView className="flex-1 bg-gray-100 p-4">
                <Text className="text-2xl font-bold mb-4 text-center">Danh sách đi chợ</Text>
                <TextInput
                    placeholder="Tìm kiếm theo tên hoặc loại..."
                    value={search}
                    onChangeText={setSearch}
                    className="bg-white p-3 rounded-lg mb-4 shadow-sm"
                />
                {filteredItems.length === 0 ? (
                    <Text className="text-center text-gray-500 mt-10">
                        Danh sách trống, thêm món cần mua nhé!
                    </Text>
                ) : (
                    <FlatList
                        data={filteredItems}
                        renderItem={renderItem}
                        keyExtractor={(item) => item.id.toString()}
                    />
                )}
                <Button mode="contained" onPress={openAddModal} className="mt-4" icon="plus">
                    Thêm mới
                </Button>
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
                        <View className="bg-white p-6 rounded-lg w-4/5 shadow-lg">
                            <Text className="text-xl font-bold mb-4">
                                {isEdit ? "Sửa món" : "Thêm món mới"}
                            </Text>
                            <TextInput
                                placeholder="Tên món (bắt buộc)"
                                value={name}
                                onChangeText={setName}
                                className="bg-gray-100 p-3 rounded mb-3"
                            />
                            <TextInput
                                placeholder="Số lượng (mặc định 1)"
                                value={quantity}
                                onChangeText={setQuantity}
                                keyboardType="numeric"
                                className="bg-gray-100 p-3 rounded mb-3"
                            />
                            <TextInput
                                placeholder="Loại (tùy chọn)"
                                value={category}
                                onChangeText={setCategory}
                                className="bg-gray-100 p-3 rounded mb-4"
                            />
                            <View className="flex-row justify-end">
                                <Button onPress={() => setModalVisible(false)}>Hủy</Button>
                                <Button onPress={saveItem} className="ml-2">
                                    Lưu
                                </Button>
                            </View>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </PaperProvider>
    );
}
