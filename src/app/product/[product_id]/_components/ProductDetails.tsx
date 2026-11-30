"use client";
import { Heart, Share, X, Loader2, MessageCircle, Truck, Store } from "lucide-react";
import { titleCase, formatINR } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { useState, useCallback, useEffect } from "react";
import { addProductToCart, getCartProducts, addProductToBuyNowCart } from "@/actions/actions";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/firebase/config";
import { toast } from "react-toastify";
import PhoneAuthModal from "@/app/_components/PhoneAuthModal";
import ProductCoupons from "./ProductCoupons";

interface Product {
  skuId: string;
  unitQuantity: number;
  shippingCost: number;
  images: string[];
  productPrice: number;
  id: string;
  quantity: number;
  categories: string[];
  variants: {
    optionValue: Array<{ name: string; hex?: string } | string>;
    optionName: string;
  }[];
  productCategory: string;
  productDiscountedPrice: number;
  active: boolean;
  productName: string;
  description: string;
  variantDetails?: VariantDetail[];
  taxRate: number;
  productUnit: string;
}

interface Combination {
  name: string;
  value: string;
}

interface VariantDetail {
  combination: Combination[];
  discountedPrice: number;
  inventory: number;
  price: number;
  sku: string;
}

interface CartProduct {
  skuId: string;
  unitQuantity: number;
  shippingCost: number;
  images: string[];
  productPrice: number;
  id: string;
  quantity: number;
  categories: string[];
  variants: {
    optionValue: string[];
    optionName: string;
  }[];
  productCategory: string;
  productDiscountedPrice?: number; // Make this optional
  active: boolean;
  productName: string;
  description: string;
  variantDetails?: {
    price: number;
    discountedPrice: number;
    inventory: number;
    combination: Combination[];
    sku: string;
  };
  taxRate: number;
  productUnit: string;
}

const ProductDetails = ({ product }: { product: Product }) => {
     
  const { refreshCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<VariantDetail | null>(
    null
  );
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [productCount, setProductCount] = useState(1);
  const [existingCartQty, setExistingCartQty] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isBuyNowLoading, setIsBuyNowLoading] = useState(false);
  const [hasVariants, setHasVariants] = useState(false);
const [showPhoneAuth, setShowPhoneAuth] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  // Absolute page URL for the WhatsApp enquiry (set after mount to avoid a
  // hydration mismatch).
  const [pageUrl, setPageUrl] = useState("");
  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const { currentUser } = useAuth();
  const router = useRouter();


  const areCombinationsEqual = useCallback(
    (comb1: Combination[], comb2: Combination[]): boolean => {
      if (!comb1 || !comb2 || comb1.length !== comb2.length) return false;
      return comb1.every((c1) =>
        comb2.some((c2) => c1.name === c2.name && c1.value === c2.value)
      );
    },
    []
  );

  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (!currentUser) return;

      try {
        const wishlistRef = doc(db, "wishlists", currentUser.uid);
        const docSnap = await getDoc(wishlistRef);

        if (docSnap.exists()) {
          const wishlistData = docSnap.data();
          const productExists = wishlistData.products.some(
            (item: { id: string }) => item.id === product.id
          );
          setIsInWishlist(productExists);
        }
      } catch (error) {
        console.error("Error checking wishlist:", error);
      }
    };

    checkWishlistStatus();
  }, [currentUser, product.id]);

  useEffect(() => {
    const hasVariants =
      !!product.variantDetails && product.variantDetails.length > 0;
    setHasVariants(hasVariants);

    if (!hasVariants) {
      setSelectedVariant({
        combination: [],
        discountedPrice: product.productDiscountedPrice,
        price: product.productPrice,
        inventory: product.quantity,
        sku: product.skuId,
      });
    } else if (product.variantDetails && product.variantDetails.length > 0) {
      const firstVariant = product.variantDetails[0];
      const initialOptions: Record<string, string> = {};

      firstVariant.combination.forEach((comb) => {
        initialOptions[comb.name] = comb.value;
      });

      setSelectedOptions(initialOptions);
      setSelectedVariant(firstVariant);
    }
  }, [product]);

  useEffect(() => {
    setIsLoading(true);
    getCartProducts()
      .then((res: CartProduct[]) => {
        const cartMatch = res.find((cartItem) => {
          if (!hasVariants) {
            return (
              cartItem.id === product.id &&
              (!cartItem.variantDetails ||
                cartItem.variantDetails.combination.length === 0)
            );
          } else {
            return (
              cartItem.id === product.id &&
              cartItem.variantDetails &&
              selectedVariant &&
              areCombinationsEqual(
                cartItem.variantDetails.combination,
                selectedVariant.combination
              )
            );
          }
        });
        setExistingCartQty(cartMatch?.quantity || 0);
      })
      .finally(() => setIsLoading(false));
  }, [selectedVariant, product, hasVariants, areCombinationsEqual]);

  const handleOptionClick = useCallback(
    (optionName: string, optionValue: string) => {
      if (!hasVariants) return;

      const newSelectedOptions = {
        ...selectedOptions,
        [optionName]: optionValue,
      };
      setSelectedOptions(newSelectedOptions);

      const matchingVariantDetail = product.variantDetails?.find((detail) =>
        detail.combination.every(
          (comb) => newSelectedOptions[comb.name] === comb.value
        )
      );
      setSelectedVariant(matchingVariantDetail || null);

      if (matchingVariantDetail) {
        setIsLoading(true);
        getCartProducts()
          .then((res: CartProduct[]) => {
            const cartMatch = res.find((cartItem) => {
              return (
                cartItem.id === product.id &&
                cartItem.variantDetails &&
                areCombinationsEqual(
                  cartItem.variantDetails.combination,
                  matchingVariantDetail.combination
                )
              );
            });
            const qty = cartMatch?.quantity || 0;
            setExistingCartQty(qty);

            const maxQtyLeft = matchingVariantDetail.inventory - qty;
            if (productCount > maxQtyLeft) {
              setProductCount(Math.max(1, maxQtyLeft));
            }
          })
          .finally(() => setIsLoading(false));
      } else {
        setExistingCartQty(0);
        setProductCount(1);
      }
    },
    [selectedOptions, productCount, product, hasVariants, areCombinationsEqual]
  );

  const handleClearOptions = useCallback(() => {
    if (!hasVariants) return;
    setSelectedOptions({});
    setSelectedVariant(null);
    setExistingCartQty(0);
    setProductCount(1);
  }, [hasVariants]);

  const increase = useCallback(() => {
    if (!selectedVariant) return;
    const totalQty = productCount + existingCartQty;
    if (totalQty < selectedVariant.inventory) {
      setProductCount((prev) => prev + 1);
    }
  }, [productCount, existingCartQty, selectedVariant]);

  const decrease = useCallback(() => {
    setProductCount((prev) => Math.max(1, prev - 1));
  }, []);

  const handleAddToCart = useCallback(async () => {
    if (hasVariants && !selectedVariant) return;

    setIsLoading(true);
    try {
      await addProductToCart({
        productId: product.id,
        variantDetails:
          hasVariants && selectedVariant ? selectedVariant : undefined,
        quantity: productCount,
      });

      window.dispatchEvent(new Event("cart-updated"));
      await refreshCart();

      setExistingCartQty((prev) => prev + productCount);
      setProductCount(1);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setIsLoading(false);
    }
  }, [product, selectedVariant, productCount, hasVariants, refreshCart]);

  const handleBuyNow = useCallback(async () => {
    if (hasVariants && !selectedVariant) return;

    setIsBuyNowLoading(true);
    try {
      await addProductToBuyNowCart({
        productId: product.id,
        variantDetails:
          hasVariants && selectedVariant ? selectedVariant : undefined,
        quantity: productCount,
      });

      router.push('/checkout?buyNow=true');

    } catch (error) {
      console.error("Failed to add to buy now cart:", error);
      toast.error("Failed to proceed to buy now.");
    } finally {
      setIsBuyNowLoading(false);
    }
  }, [product, selectedVariant, productCount, hasVariants, router]);

  const handlePhoneVerified = (phoneNumber: string, _uid?: string) => {
    console.log("Verified phone number:", phoneNumber);
    // Do something with the verified phone number
  };

  const handleAddToWishlist = useCallback(async () => {
    if (!currentUser) {
      toast.info("Please login to add items to your wishlist");
      setShowPhoneAuth(true);
      return;
    }

    setIsWishlistLoading(true);
    try {
      const wishlistRef = doc(db, "wishlists", currentUser.uid);
      const docSnap = await getDoc(wishlistRef);

      const productData = {
        id: product.id,
        name: product.productName,
        price: selectedVariant?.price || product.productPrice,
        discountedPrice:
          selectedVariant?.discountedPrice || product.productDiscountedPrice,
        image: product.images[0],
        variant: selectedVariant
          ? {
              combination: selectedVariant.combination,
              sku: selectedVariant.sku,
            }
          : undefined,
        addedAt: new Date().toISOString(),
      };

      if (docSnap.exists()) {
        // Update existing wishlist
        const wishlistData = docSnap.data();
        const productIndex = wishlistData.products.findIndex(
          (item: { id: string }) => item.id === product.id
        );

        if (productIndex >= 0) {
          // Remove from wishlist if already exists
          const updatedProducts = wishlistData.products.filter(
            (item: { id: string }) => item.id !== product.id
          );
          await updateDoc(wishlistRef, {
            products: updatedProducts,
          });
          setIsInWishlist(false);
          toast.success("Removed from wishlist");
        } else {
          // Add to existing wishlist
          await updateDoc(wishlistRef, {
            products: [...wishlistData.products, productData],
          });
          setIsInWishlist(true);
          toast.success("Added to wishlist");
        }
      } else {
        // Create new wishlist
        await setDoc(wishlistRef, {
          userId: currentUser.uid,
          products: [productData],
          createdAt: new Date().toISOString(),
        });
        setIsInWishlist(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      toast.error("Failed to update wishlist");
    } finally {
      setIsWishlistLoading(false);
    }
  }, [currentUser, product, selectedVariant]);


// Update the handleShare function to include WhatsApp sharing with photo
const handleShare = async () => {
  const productUrl = `${window.location.origin}/product/${product.id}`;
  const shareText = `Check out ${product.productName} on our store! ${productUrl}`;
  const imageUrl = product.images[0]; // Using the first product image

  try {
    if (navigator.share) {
      // Use native share API if available (mobile devices)
      await navigator.share({
        title: product.productName,
        text: shareText,
        url: productUrl,
      });
    } else if (navigator.userAgent.match(/WhatsApp/i)) {
      // Special handling for WhatsApp web
      window.open(`https://web.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + imageUrl)}`, '_blank');
    } else {
      // Fallback for desktop and other browsers
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const whatsappUrl = isMobile 
        ? `whatsapp://send?text=${encodeURIComponent(shareText + ' ' + imageUrl)}`
        : `https://web.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + imageUrl)}`;
      
      window.open(whatsappUrl, '_blank');
    }
  } catch (err) {
    // User cancelled the share or it failed - show the share modal as fallback
    setShowShareModal(true);
  }
};

// Update the ShowShareModal component to include WhatsApp sharing option
const ShowShareModal = ({ product, setShowShareModal }: { product: Product, setShowShareModal: (show: boolean) => void }) => {
  const shareOnWhatsApp = () => {
    const productUrl = `${window.location.origin}/product/${product.id}`;
    const shareText = `Check out ${product.productName} on our store! ${productUrl}`;
    const imageUrl = product.images[0];
    
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const whatsappUrl = isMobile 
      ? `whatsapp://send?text=${encodeURIComponent(shareText + ' ' + imageUrl)}`
      : `https://web.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + imageUrl)}`;
    
    window.open(whatsappUrl, '_blank');
    setShowShareModal(false);
  };

  const productUrl = `${window.location.origin}/product/${product.id}`;

  return (
    <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 bg-opacity-30 backdrop-blur-sm">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Share Product</h3>
          <button onClick={() => setShowShareModal(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={shareOnWhatsApp}
            className="w-full flex items-center justify-center gap-2 bg-ink text-white py-2 px-4 hover:bg-walnut transition-colors"
          >
   
            Share via WhatsApp
          </button>
          
          {/* Other share options can be added here */}
          <div className="flex justify-center gap-4">
            {/* Facebook, Twitter, etc. */}
          </div>
          
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Or copy link:</p>
            <div className="flex">
              <input
                type="text"
                readOnly
                value={productUrl}
                className="flex-1 border border-gray-300 rounded-l px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(productUrl);
                  toast.success("Link copied to clipboard!");
                }}
                className="bg-gray-200 hover:bg-gray-300 px-3 py-2 rounded-r text-sm transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};






  return (
    <div className="w-full">
      <h1 className="text-ink font-light text-[1.75rem] md:text-[2.25rem] leading-[1.15]">
        {titleCase(product.productName)}
      </h1>

      {(() => {
        const sale = selectedVariant?.discountedPrice || product.productDiscountedPrice;
        const mrp = selectedVariant?.price || product.productPrice;
        const off = mrp > sale ? Math.round(((mrp - sale) / mrp) * 100) : 0;
        return (
          <div className="mt-4 mb-7 flex items-baseline flex-wrap gap-x-3 gap-y-1">
            <p className={`text-[1.375rem] ${off ? "text-rani" : "text-ink"}`}>
              {formatINR(sale)}
            </p>
            {off > 0 && (
              <>
                <p className="text-base text-mist line-through">{formatINR(mrp)}</p>
                <p className="text-sm text-rani">{off}% off</p>
              </>
            )}
          </div>
        );
      })()}

      {hasVariants && product.variants && (
        <div className="space-y-6 mb-6 pt-6 border-t border-ink/10">
          {product.variants.map((variant) => (
            <div key={variant.optionName} className="space-y-2">
              <h3 className="text-[15px] text-mist">
                {variant.optionName}:{" "}
                <span className="text-ink">
                  {selectedOptions[variant.optionName] || "Select"}
                </span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {variant.optionValue.map((value) => {
                  const valueObj =
                    typeof value === "string" ? { name: value } : value;
                  return variant.optionName?.toLowerCase() === "color" ? (
                    <div
                      key={valueObj.name}
                      className="flex flex-col items-center"
                    >
                      <button
                        onClick={() =>
                          handleOptionClick(variant.optionName, valueObj.name)
                        }
                        className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedOptions[variant.optionName] === valueObj.name
                            ? "border-ink ring-1 ring-ink"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        aria-label={`Select color ${valueObj.name}`}
                      >
                        <div
                          style={{ backgroundColor: valueObj.hex || "#ccc" }}
                          className="w-7 h-7 rounded-full"
                        />
                      </button>
                      <span className="text-xs text-gray-500 mt-1">
                        {valueObj.name}
                      </span>
                    </div>
                  ) : (
                    <button
                      key={valueObj.name}
                      onClick={() =>
                        handleOptionClick(variant.optionName, valueObj.name)
                      }
                      aria-pressed={selectedOptions[variant.optionName] === valueObj.name}
                      className={`h-11 min-w-[3rem] px-4 rounded-full border text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                        selectedOptions[variant.optionName] === valueObj.name
                          ? "bg-ink text-white border-ink"
                          : "bg-white text-ink border-ink/20 hover:border-ink"
                      }`}
                    >
                      {valueObj.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {Object.keys(selectedOptions).length > 0 && (
            <button
              onClick={handleClearOptions}
              className="flex items-center gap-1 text-sm text-mist hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" /> Clear selection
            </button>
          )}
        </div>
      )}


      <div className="flex gap-6 mb-6">
  <button
          className="flex items-center gap-2 transition-colors"
          onClick={handleAddToWishlist}
          disabled={isWishlistLoading}
        >
          {isWishlistLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Heart
              className={`w-5 h-5 ${
                isInWishlist ? "fill-rani text-rani" : "text-ink"
              }`}
            />
          )}
          <span
            className={`text-sm ${
              isInWishlist ? "text-rani" : "text-ink"     }`}
          >
            {isInWishlist ? "In Wishlist" : "Add to Wishlist"}
          </span>
        </button>

     <button 
          onClick={handleShare}
          className="flex items-center gap-2 text-ink hover:text-walnut transition-colors"
        >
          <Share className="w-5 h-5" />
          <span className="text-sm">Share</span>
        </button></div>



      {selectedVariant && (
        <div className="mb-6">
          <p className="flex items-center gap-2 text-sm">
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${
                selectedVariant.inventory <= 0
                  ? "bg-stone-400"
                  : selectedVariant.inventory <= 3
                  ? "bg-amber-500"
                  : "bg-emerald-600"
              }`}
            />
            <span className={selectedVariant.inventory > 0 ? "text-ink" : "text-mist"}>
              {selectedVariant.inventory <= 0
                ? "Sold out in this option"
                : selectedVariant.inventory <= 3
                ? `Only ${selectedVariant.inventory} left`
                : "In stock"}
            </span>
          </p>

          {selectedVariant.inventory > 0 && (
            <div className="mt-4">
              <span className="text-[15px] text-mist">Quantity</span>
              <div className="flex items-center rounded-full border border-ink/20 overflow-hidden h-11 justify-center w-fit mt-2">
                <button
                  onClick={decrease}
                  disabled={productCount <= 1}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-ink hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  −
                </button>
                <span className="w-10 text-center text-ink flex items-center justify-center" aria-live="polite">
                  {productCount}
                </span>
                <button
                  onClick={increase}
                  disabled={
                    productCount + existingCartQty >= selectedVariant.inventory
                  }
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-ink hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="w-full bg-white md:bg-transparent px-4 py-3 md:p-0 border-t border-ink/10 md:border-none fixed md:static bottom-0 left-0 right-0 z-10">
        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={
              !selectedVariant ||
              productCount + existingCartQty > selectedVariant.inventory ||
              isLoading || isBuyNowLoading ||
              productCount === 0
            }
            className={`w-full h-12 rounded-full text-[15px] tracking-wide flex items-center justify-center gap-2 transition-colors ${
              !selectedVariant ||
              productCount + existingCartQty > selectedVariant.inventory ||
              isLoading || isBuyNowLoading ||
              productCount === 0
                ? "bg-stone-200 text-mist cursor-not-allowed"
                : "bg-ink text-white hover:bg-walnut"
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                <span>Adding...</span>
              </>
            ) : (
              <span>Add to cart</span>
            )}
            {existingCartQty > 0 && (
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {existingCartQty} in cart
              </span>
            )}
          </button>

          <button
            onClick={handleBuyNow}
            disabled={
              !selectedVariant ||
              productCount + existingCartQty > selectedVariant.inventory ||
              isLoading || isBuyNowLoading ||
              productCount === 0
            }
            className={`w-full h-12 rounded-full text-[15px] tracking-wide flex items-center justify-center gap-2 transition-colors ${
              !selectedVariant ||
              productCount + existingCartQty > selectedVariant.inventory ||
              isLoading || isBuyNowLoading ||
              productCount === 0
                ? "border border-stone-200 text-mist cursor-not-allowed"
                : "border border-ink text-ink hover:bg-ink hover:text-white"
            }`}
          >
            {isBuyNowLoading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                <span>Processing...</span>
              </>
            ) : (
              <span>Buy now</span>
            )}
          </button>
        </div>
      </div>

      <a
        href={whatsappLink(
          `Hi Kathy's, I'd like to know more about ${titleCase(product.productName)}${pageUrl ? ` (${pageUrl})` : ""}`
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 text-[15px] text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
      >
        <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
        Ask about this on WhatsApp
      </a>

      <ul className="mt-7 border-y border-ink/10 divide-y divide-ink/10 text-sm">
        <li className="flex items-start gap-3 py-3.5">
          <Truck className="h-[18px] w-[18px] mt-0.5 shrink-0 text-mist" strokeWidth={1.5} aria-hidden />
          <span className="text-ink">Dispatched in 1 to 2 business days. Delivered across India in 3 to 5 business days.</span>
        </li>
        <li className="flex items-start gap-3 py-3.5">
          <Store className="h-[18px] w-[18px] mt-0.5 shrink-0 text-mist" strokeWidth={1.5} aria-hidden />
          <span className="text-ink">
            Size and colour exchanges within 7 days. Or see it first at our Alappuzha or Kochi store.
          </span>
        </li>
      </ul>

      <p className="mt-4 text-[13px] text-mist">
        SKU {selectedVariant?.sku || product.skuId || "N/A"}
      </p>

      <div className="mt-6">
        <ProductCoupons
          product={product}
          selectedVariant={selectedVariant}
          hasVariants={hasVariants}
        />
      </div>

      {showShareModal && (
 <ShowShareModal product={product} setShowShareModal={setShowShareModal}/>
)}

      <PhoneAuthModal
        isOpen={showPhoneAuth}
        onClose={() => setShowPhoneAuth(false)}
        onSuccess={handlePhoneVerified}
      />
    </div>
  );
};

export default ProductDetails;
