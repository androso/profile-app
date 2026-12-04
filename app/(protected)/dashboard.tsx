import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRouter } from "expo-router";
import Drawer from "expo-router/drawer";
import {
	ActivityIndicator,
	Dimensions,
	Image,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DrawerActions } from "@react-navigation/native";
import { useDrawer } from "../../src/admin/viewmodels/use-drawer";
import { useCreateProduct } from "../../src/products/viewmodels/useCreateProduct";
import { FlatList, TextInput } from "react-native-gesture-handler";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 44) / 2;

export default function DashboardScreen() {
	const navigation = useNavigation();
	const router = useRouter();
	const { profile } = useDrawer();
	const {
		categories,
		selectedCategoryId,
		setSelectedCategoryId,
		products,
		searchQuery,
		setSearchQuery,
		isLoadingCategories,
		isLoadingProduct,
		refreshProducts,
	} = useCreateProduct();

	const openMenu = () => {
		navigation.dispatch(DrawerActions.openDrawer());
	};

	return (
		<SafeAreaView style={styles.container}>
			{/* Omitir el drawer por defecto */}
			<Drawer.Screen options={{ headerShown: false }} />
			<View style={styles.header}>
				<TouchableOpacity onPress={openMenu} style={{ padding: 15 }}>
					<Ionicons name="menu-outline" size={30} color="#005C3A" />
				</TouchableOpacity>

				<Text style={styles.logoText}>ShopEase</Text>
				<TouchableOpacity
					style={styles.profileContainer}
					onPress={() => router.push("/profile")}
				>
					<Image
						source={{ uri: profile.avatarUrl }}
						style={styles.avatarImage}
					/>
				</TouchableOpacity>
			</View>
			<View style={styles.searchContainer}>
				<Ionicons name="search-outline" size={20} style={styles.searchIcon} />
				<TextInput
					placeholder="Search products"
					style={styles.searchInput}
					value={searchQuery}
					onChangeText={setSearchQuery}
				/>
			</View>
			<View style={styles.categoriesWrapper}>
				{isLoadingCategories ? (
					<ActivityIndicator
						color="#005C3A"
						size="small"
						style={styles.categoriesLoader}
					/>
				) : (
					<FlatList
						horizontal
						showsHorizontalScrollIndicator={false}
						data={[{ id: null, name: "All Categories" }, ...categories]}
						keyExtractor={(item) => item.id === null ? "all" : item.id.toString()}
						contentContainerStyle={styles.categoriesList}
						renderItem={({ item }) => {
							const isSelected = item.id === selectedCategoryId;
							return (
								<TouchableOpacity
									onPress={() => setSelectedCategoryId(item.id)}
									accessibilityRole="button"
									accessibilityState={{ selected: isSelected }}
									style={[
										styles.categoryItem,
										isSelected && styles.categoryItemSelected,
									]}
								>
									<Text
										style={[
											styles.categoryText,
											isSelected && styles.categoryTextSelected,
										]}
									>
										{item.name}
									</Text>
								</TouchableOpacity>
							);
						}}
					/>
				)}
			</View>
			<FlatList
				data={products}
				keyExtractor={(item) => item.id.toString()}
				numColumns={2}
				showsVerticalScrollIndicator={false}
				style={{ flex: 1 }}
				contentContainerStyle={styles.productList}
				columnWrapperStyle={styles.gridRowSpace}
				refreshing={isLoadingProduct}
				onRefresh={() => void refreshProducts()}
				ListEmptyComponent={
					isLoadingCategories || isLoadingProduct ? (
						<ActivityIndicator color="#005C3A" size="large" className="mt-10" />
					) : (
						<View className="items-center gap-3 py-10">
							<Ionicons name="bag-handle-outline" size={48} color="#9CA3AF" />
							<Text className="text-center text-base text-gray-500">
								{searchQuery.trim()
									? "No se encontraron productos para tu búsqueda."
									: "No hay productos en esta categoría."}
							</Text>
						</View>
					)
				}
				renderItem={({ item }) => {
					return (
						<TouchableOpacity
							style={styles.cardContainer}
							accessibilityRole="button"
							accessibilityLabel={`Ver detalle de ${item.name}`}
							onPress={() =>
								router.push({
									pathname: '/product-detail',
									params: {
										productId: String(item.id),
										name: item.name,
										categoryName: item.categoryName,
										description: item.description,
										regularPrice: String(item.regularPrice),
										offerPrice:
											typeof item.offerPrice === 'number'
												? String(item.offerPrice)
												: '',
										initialStock:
											typeof item.initialStock === 'number'
												? String(item.initialStock)
												: '',
										imageUrl: item.imageUrl,
									},
								})
							}
						>
							<View style={styles.imageWrapper}>
								{item.imageUrl ? (
									<Image
										source={{ uri: item.imageUrl }}
										style={styles.productImage}
										resizeMode="cover"
									/>
								) : (
									<View className="flex-1 items-center justify-center">
										<Ionicons name="cube-outline" size={48} color="#9CA3AF" />
									</View>
								)}
							</View>
							<View style={styles.productInfo}>
								<Text style={styles.productTitle}>{item.name}</Text>
								<Text style={styles.productDescription}>
									{item.description}
								</Text>
								<View style={styles.priceRow}>
									<Text>${(Number(item.regularPrice) || 0).toFixed(2)}</Text>
									<View style={styles.cartBtn}>
										<Ionicons
											name="cart-outline"
											size={16}
											color="#FFFFFF"
										/>
									</View>
								</View>
							</View>
						</TouchableOpacity>
					);
				}}
			/>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 18,
		paddingVertical: 14,
	},
	logoText: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#005C3A",
	},
	profileContainer: {
		borderRadius: 20,
		overflow: "hidden",
		borderWidth: 1,
	},
	avatarImage: {
		width: 40,
		height: 40,
	},
	searchContainer: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#fff",
		marginHorizontal: 16,
		marginTop: 8,
		marginBottom: 20,
		paddingHorizontal: 14,
		paddingVertical: 12,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 14,
	},
	searchIcon: {
		marginRight: 10,
	},
	searchInput: {
		flex: 1,
		fontSize: 15,
		color: "#1F2937",
		padding: 0,
	},
	categoriesWrapper: {
		maxHeight: 50,
		marginBottom: 16,
	},
	categoriesLoader: {
		height: 50,
		alignSelf: "center",
	},
	categoriesList: {
		paddingHorizontal: 16,
		alignItems: "center",
	},
	categoryItem: {
		paddingHorizontal: 18,
		paddingVertical: 10,
		backgroundColor: "#E5E7EB",
		borderRadius: 24,
		marginRight: 10,
	},
	categoryItemSelected: {
		backgroundColor: "#005c3a",
	},
	categoryText: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#374151",
	},
	categoryTextSelected: {
		color: "#fff",
	},
	productList: {
		paddingHorizontal: 16,
		paddingBottom: 24,
	},
	gridRowSpace: {
		justifyContent: "space-between",
	},
	cardContainer: {
		width: CARD_WIDTH,
		backgroundColor: "#FFFFFF",
		borderRadius: 16,
		marginBottom: 16,
		overflow: "hidden",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 5,
		elevation: 2,
	},
	imageWrapper: {
		height: 140,
		width: "100%",
		backgroundColor: "#F3F4F6",
		position: "relative",
	},
	productImage: {
		width: "100%",
		height: "100%",
	},
	productInfo: {
		padding: 12,
	},
	productTitle: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#1F2937",
		marginBottom: 4,
	},
	productDescription: {
		fontSize: 11,
		color: "#6B7280",
		marginBottom: 4,
	},
	priceRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	cartBtn: {
		backgroundColor: "#00B074",
		width: 30,
		height: 30,
		justifyContent: "center",
		alignItems: "center",
		borderRadius: 15,
	},
});
