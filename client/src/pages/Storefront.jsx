import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import { Spinner, Banner, Modal, StatusPill } from "../components/ui";
import api, { errMsg } from "../lib/api";

function Stars({ rating }) {
  const full = Math.round(rating || 0);
  return <span className="text-terracotta">{"★".repeat(full)}<span className="opacity-20">{"★".repeat(5-full)}</span></span>;
}

function PhotoCarousel({ photos, title, itemId, slug, initialLikes, initialComments }) {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [likes, setLikes] = useState(initialLikes || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState(initialComments || []);
  const [commentText, setCommentText] = useState("");
  const [commentName, setCommentName] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [swiping, setSwiping] = useState(false);
  
  if (!photos || photos.length === 0) return (
    <div className="aspect-video rounded-2xl flex items-center justify-center text-sm" style={{background:"var(--bg)", color:"var(--muted)"}}>No photos yet</div>
  );
  
  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;
  
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setSwiping(true);
  };
  
  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && photos.length > 1) {
      setIdx((i) => (i + 1) % photos.length);
    }
    if (isRightSwipe && photos.length > 1) {
      setIdx((i) => (i - 1 + photos.length) % photos.length);
    }
    
    setSwiping(false);
  };
  
  const handleLike = async () => {
    if (hasLiked) return;
    try {
      await api.post(`/storefront/${slug}/items/${itemId}/like`);
      setLikes(likes + 1);
      setHasLiked(true);
    } catch(err) {
      console.error("Like failed:", err);
    }
  };
  
  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !commentName.trim()) return;
    
    setSubmitting(true);
    try {
      const { data } = await api.post(`/storefront/${slug}/items/${itemId}/comment`, {
        name: commentName,
        text: commentText
      });
      setComments([...comments, data.comment]);
      setCommentText("");
      setShowComments(true);
    } catch(err) {
      alert(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleZoomIn = () => setZoom(z => Math.min(z + 0.5, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.5, 1));
  
  return (
    <>
      <div className="space-y-3">
        {/* Main photo with swipeable carousel */}
        <div 
          className="relative rounded-2xl overflow-hidden aspect-video cursor-pointer select-none"
          onClick={() => setLightbox(true)}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{ touchAction: 'pan-y' }}
        >
          <img 
            src={photos[idx]} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-300"
            style={{
              transform: swiping && touchEnd ? `translateX(${(touchEnd - touchStart) * 0.5}px)` : 'none'
            }}
            draggable="false"
          />
          
          {photos.length > 1 && (
            <>
              {/* Click navigation buttons - hidden on mobile */}
              <button 
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i-1+photos.length)%photos.length); }}
                className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 hover:bg-black/80 text-white items-center justify-center text-xl font-bold transition-all"
              >‹</button>
              <button 
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i+1)%photos.length); }}
                className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/60 hover:bg-black/80 text-white items-center justify-center text-xl font-bold transition-all"
              >›</button>
              
              {/* Dot indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {photos.map((_,i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); setIdx(i); }}
                    className={`h-2 rounded-full transition-all ${i===idx?"bg-white w-6":"bg-white/50 w-2"}`}
                  />
                ))}
              </div>
            </>
          )}
          
          <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full font-medium">
            {idx + 1} / {photos.length}
          </div>
          
          <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1">
            <span>🔍</span>
            <span className="hidden sm:inline">Tap to enlarge</span>
            <span className="sm:hidden">Tap</span>
          </div>
          
          {/* Swipe hint for mobile */}
          {photos.length > 1 && (
            <div className="sm:hidden absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full">
              👆 Swipe for more
            </div>
          )}
        </div>
        
        {/* Social actions - Facebook style */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleLike}
              disabled={hasLiked}
              className={`flex items-center gap-2 transition-all ${hasLiked ? 'text-terracotta' : 'text-muted hover:text-terracotta'}`}
            >
              <span className="text-2xl">{hasLiked ? '❤️' : '🤍'}</span>
              <span className="text-sm font-semibold">{likes} {likes === 1 ? 'Like' : 'Likes'}</span>
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 text-muted hover:text-bark transition-all"
            >
              <span className="text-2xl">💬</span>
              <span className="text-sm font-semibold">{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</span>
            </button>
            <button 
              onClick={() => {
                const url = `${window.location.origin}/s/${slug}`;
                if (navigator.share) {
                  navigator.share({ title, url });
                } else {
                  navigator.clipboard.writeText(url);
                  alert('Link copied to clipboard!');
                }
              }}
              className="flex items-center gap-2 text-muted hover:text-bark transition-all"
            >
              <span className="text-2xl">📤</span>
              <span className="text-sm font-semibold">Share</span>
            </button>
          </div>
        </div>
        
        {/* Comments section */}
        {showComments && (
          <div className="border-t pt-3 space-y-3" style={{borderColor:"var(--border)"}}>
            {/* Existing comments */}
            {comments.length > 0 && (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {comments.map((comment, i) => (
                  <div key={i} className="flex gap-2">
                    <div className="h-8 w-8 rounded-full bg-terracotta/20 flex items-center justify-center text-xs font-bold shrink-0">
                      {comment.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 bg-sand/30 dark:bg-white/5 rounded-2xl px-3 py-2">
                      <p className="text-sm font-semibold" style={{color:"var(--ink)"}}>{comment.name}</p>
                      <p className="text-sm mt-0.5" style={{color:"var(--muted)"}}>{comment.text}</p>
                      {comment.created_at && (
                        <p className="text-xs mt-1 opacity-60" style={{color:"var(--muted)"}}>
                          {new Date(comment.created_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Add comment form */}
            <form onSubmit={handleComment} className="space-y-2">
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="Your name"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className="input flex-1"
                  required
                />
              </div>
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="input flex-1"
                  required
                />
                <button 
                  type="submit"
                  disabled={submitting || !commentText.trim() || !commentName.trim()}
                  className="btn-primary px-4 whitespace-nowrap disabled:opacity-50"
                >
                  {submitting ? '...' : 'Post'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Fullscreen lightbox */}
      {lightbox && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center" onClick={() => { setLightbox(false); setZoom(1); }}>
          <div 
            className="relative w-full h-full overflow-auto flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={photos[idx]} 
              alt={title}
              className="object-contain transition-transform duration-200"
              style={{
                transform: `scale(${zoom})`,
                maxWidth: zoom === 1 ? '100%' : 'none',
                maxHeight: zoom === 1 ? '100%' : 'none',
              }}
            />
          </div>
          
          {/* Zoom controls */}
          <div className="fixed top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg z-10">
            <button
              onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}
              disabled={zoom <= 1}
              className="h-10 w-10 rounded-full bg-bark text-white text-xl font-bold disabled:opacity-30"
            >−</button>
            <span className="text-sm font-bold text-bark min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>
            <button
              onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}
              disabled={zoom >= 3}
              className="h-10 w-10 rounded-full bg-bark text-white text-xl font-bold disabled:opacity-30"
            >+</button>
          </div>
          
          {/* Close button */}
          <button
            onClick={() => { setLightbox(false); setZoom(1); }}
            className="fixed top-4 right-4 h-12 w-12 rounded-full bg-white text-bark text-2xl font-bold shadow-lg z-10"
          >✕</button>
          
          {/* Navigation */}
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i-1+photos.length)%photos.length); setZoom(1); }}
                className="fixed left-4 top-1/2 -translate-y-1/2 h-14 w-14 rounded-full bg-white text-bark text-3xl font-bold shadow-lg z-10"
              >‹</button>
              <button
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i+1)%photos.length); setZoom(1); }}
                className="fixed right-4 top-1/2 -translate-y-1/2 h-14 w-14 rounded-full bg-white text-bark text-3xl font-bold shadow-lg z-10"
              >›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}

function OrderModal({ product, fundi, onClose }) {
  const [form, setForm] = useState({ customer_name:"", customer_phone:"", payment_type:"cash", order_type: product ? "stock" : "custom", custom_description:"" });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const price = product ? (form.payment_type === "hp" ? product.hp_price : product.cash_price) : 0;

  async function submit(e) {
    e.preventDefault(); setError(""); setSending(true);
    try {
      await api.post(`/storefront/${fundi.slug}/orders`, {
        ...form,
        product_id: product?.id || null,
      });
      setSubmitted(true);
      // Show payment instructions if fundi has till number
      if (fundi.till_number && product && form.payment_type === "cash") {
        setShowPayment(true);
      }
    } catch(err) { setError(errMsg(err)); }
    finally { setSending(false); }
  }

  if (submitted) return (
    <Modal title={showPayment ? "💳 Payment Instructions" : "Order sent!"} onClose={onClose}>
      <div className="text-center py-6 space-y-4">
        {showPayment && fundi.till_number ? (
          <>
            <div className="text-5xl">📱</div>
            <p className="font-semibold" style={{color:"var(--ink)"}}>Pay {fundi.name} via M-Pesa</p>
            
            <div className="bg-terracotta/10 rounded-xl p-4 space-y-3 text-left">
              <div className="bg-white dark:bg-bark rounded-lg p-3 text-center">
                <p className="text-xs font-semibold mb-1" style={{color:"var(--muted)"}}>Till Number:</p>
                <p className="text-3xl font-bold text-terracotta">{fundi.till_number}</p>
              </div>
              
              <div className="bg-white dark:bg-bark rounded-lg p-3 text-center">
                <p className="text-xs font-semibold mb-1" style={{color:"var(--muted)"}}>Amount to Pay:</p>
                <p className="text-2xl font-bold text-terracotta">KES {price.toLocaleString()}</p>
              </div>

              <div className="text-xs space-y-1" style={{color:"var(--muted)"}}>
                <p>📍 <strong>How to pay:</strong></p>
                <ol className="list-decimal ml-5 space-y-0.5">
                  <li>Go to M-Pesa on your phone</li>
                  <li>Select "Lipa Na M-Pesa" → "Buy Goods and Services"</li>
                  <li>Enter Till: <strong>{fundi.till_number}</strong></li>
                  <li>Enter amount: <strong>KES {price.toLocaleString()}</strong></li>
                  <li>Enter PIN and confirm</li>
                </ol>
              </div>
            </div>
            
            <p className="text-sm" style={{color:"var(--muted)"}}>
              {fundi.name} will confirm your payment and contact you on WhatsApp or phone to arrange pickup.
            </p>
            <button onClick={onClose} className="btn-primary w-full">Done</button>
          </>
        ) : (
          <>
            <div className="text-5xl">✅</div>
            <p className="font-semibold" style={{color:"var(--ink)"}}>Your order is with {fundi.name}</p>
            <p className="text-sm" style={{color:"var(--muted)"}}>They'll confirm and contact you directly on WhatsApp or phone. The product stays reserved for you until confirmed.</p>
            <button onClick={onClose} className="btn-primary w-full">Done</button>
          </>
        )}
      </div>
    </Modal>
  );

  return (
    <Modal title={product ? `Order: ${product.title}` : "Request a custom build"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <Banner kind="error">{error}</Banner>}
        <div><label className="label">Your name *</label><input className="input" value={form.customer_name} onChange={(e) => setForm((f) => ({...f,customer_name:e.target.value}))} required/></div>
        <div><label className="label">Your phone number *</label><input className="input" value={form.customer_phone} onChange={(e) => setForm((f) => ({...f,customer_phone:e.target.value}))} placeholder="07XXXXXXXX" required/></div>
        {!product && (
          <div><label className="label">Describe what you want built</label>
            <textarea className="input" rows={3} value={form.custom_description} onChange={(e) => setForm((f) => ({...f,custom_description:e.target.value}))} placeholder="e.g. I saw the mahogany dining table on your profile. Can you make me one in a slightly smaller size?"/>
          </div>
        )}
        {product && (
          <div>
            <label className="label">Payment method</label>
            <div className="grid grid-cols-2 gap-3">
              {[["cash","Cash — KES "+product.cash_price.toLocaleString()], ["hp","HP (installments) — KES "+product.hp_price.toLocaleString()]].map(([val, label]) => (
                <button key={val} type="button" onClick={() => setForm((f) => ({...f,payment_type:val}))}
                  className={`py-3 px-4 rounded-xl border-2 text-sm font-semibold text-left transition-all ${form.payment_type===val?"border-terracotta bg-terracotta/5 text-terracotta-dark":"border-transparent"}`}
                  style={{borderColor: form.payment_type===val ? undefined : "var(--border)", background: form.payment_type===val ? undefined : "var(--card)"}}>
                  {label}
                  {val==="hp" && <span className="block text-[10px] font-normal mt-0.5" style={{color:"var(--muted)"}}>Pay in installments, pick up after full payment</span>}
                </button>
              ))}
            </div>
            {price > 0 && <p className="text-sm font-semibold text-terracotta mt-2">Total: KES {price.toLocaleString()}</p>}
          </div>
        )}
        <button className="btn-primary w-full py-3" disabled={sending}>{sending ? "Sending…" : "Place order"}</button>
        <p className="text-xs text-center" style={{color:"var(--muted)"}}>No payment now — {fundi.name} will confirm and arrange payment directly with you.</p>
      </form>
    </Modal>
  );
}

export default function Storefront() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [orderProduct, setOrderProduct] = useState(undefined); // undefined=closed, null=custom, product=stock
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  async function load() {
    try { const { data } = await api.get(`/storefront/${slug}`); setData(data); }
    catch(err) { setError(errMsg(err, "This storefront could not be found.")); }
  }
  useEffect(() => { load(); }, [slug]);

  async function submitReview(e) {
    e.preventDefault();
    await api.post(`/storefront/${slug}/reviews`, { reviewer_name: reviewName, rating: reviewRating, comment: reviewComment });
    setReviewSent(true); load();
  }

  if (error) return <div><PublicNavbar/><div className="max-w-lg mx-auto px-5 py-20 text-center"><h1 className="font-display text-2xl font-bold" style={{color:"var(--ink)"}}>Storefront not found</h1><p className="mt-2" style={{color:"var(--muted)"}}>{error}</p></div></div>;
  if (!data) return <div><PublicNavbar/><Spinner/></div>;

  const { profile, items, reviews, avg_rating } = data;
  const waLink = profile.whatsapp ? `https://wa.me/254${profile.whatsapp.replace(/^0/,"")}` : null;

  const inProgress = items.filter((i) => i.status === "in_progress");
  const available = items.filter((i) => i.status === "available");
  const past = items.filter((i) => ["reserved","sold"].includes(i.status));

  return (
    <div style={{background:"var(--bg)", minHeight:"100vh"}}>
      <PublicNavbar/>

      {orderProduct !== undefined && (
        <OrderModal product={orderProduct} fundi={profile} onClose={() => setOrderProduct(undefined)}/>
      )}

      {/* Hero */}
      <section className="bg-bark text-white">
        <div className="max-w-4xl mx-auto px-5 py-10 flex flex-col sm:flex-row sm:items-center gap-5">
          {profile.photo_url ? (
            <img 
              src={profile.photo_url} 
              alt={profile.name}
              className="h-24 w-24 rounded-full object-cover border-4 border-terracotta shadow-lg shrink-0"
            />
          ) : (
            <div className="h-24 w-24 rounded-full bg-terracotta flex items-center justify-center font-display text-4xl font-bold shrink-0 shadow-lg">
              {profile.name?.[0]||"F"}
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-bold">{profile.name}</h1>
              {profile.verified && <span className="text-[11px] font-bold uppercase tracking-wide bg-terracotta px-2.5 py-1 rounded-full">Verified Pro</span>}
            </div>
            <p className="text-sand/80 mt-1">{profile.trade} · {profile.location}</p>
            {avg_rating && <div className="mt-1.5 flex items-center gap-1.5 text-sm"><Stars rating={avg_rating}/> <span className="text-sand/70">{avg_rating} ({reviews.length} reviews)</span></div>}
            {profile.bio && <p className="text-sand/80 text-sm mt-2 max-w-lg">{profile.bio}</p>}
          </div>
          <div className="flex flex-col gap-2 sm:items-end shrink-0">
            {waLink && <a href={waLink} target="_blank" rel="noreferrer" className="btn-primary whitespace-nowrap">💬 WhatsApp {profile.name?.split(" ")[0]}</a>}
            <button onClick={() => setOrderProduct(null)} className="btn-secondary !bg-white/10 !border-white/20 !text-white whitespace-nowrap">🔨 Request custom build</button>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-5 py-10 space-y-10">
        {/* Payment Information Banner */}
        {profile.till_number && (
          <div className="card bg-gradient-to-r from-terracotta/10 to-terracotta/5 dark:from-terracotta/20 dark:to-terracotta/10 border-2 border-terracotta/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📱</span>
                  <h3 className="font-display font-bold text-bark dark:text-sand">Pay via M-Pesa</h3>
                </div>
                <p className="text-sm" style={{color:"var(--muted)"}}>
                  Send payment directly to {profile.name?.split(" ")[0]}'s M-Pesa Till Number
                </p>
              </div>
              <div className="bg-white dark:bg-bark rounded-xl p-4 text-center shadow-sm">
                <p className="text-xs font-semibold mb-1" style={{color:"var(--muted)"}}>Till Number</p>
                <p className="text-3xl font-bold text-terracotta">{profile.till_number}</p>
              </div>
            </div>
          </div>
        )}

        {/* Available products - Facebook-style feed */}
        {available.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold mb-4" style={{color:"var(--ink)"}}>Available now — order today</h2>
            <div className="space-y-4">
              {available.map((item) => (
                <div key={item.id} className="bg-white dark:bg-bark rounded-2xl shadow-md overflow-hidden border border-gray-200 dark:border-white/10">
                  {/* Post Header - Like Facebook */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-white/5">
                    {profile.photo_url ? (
                      <img 
                        src={profile.photo_url} 
                        alt={profile.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-terracotta flex items-center justify-center font-bold text-white text-sm">
                        {profile.name?.[0]||"F"}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-sm" style={{color:"var(--ink)"}}>{profile.name}</p>
                      <p className="text-xs" style={{color:"var(--muted)"}}>
                        {new Date(item.created_at).toLocaleDateString('en-KE', { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <button className="text-muted hover:bg-gray-100 dark:hover:bg-white/10 rounded-full p-2">
                      <span className="text-xl">•••</span>
                    </button>
                  </div>
                  
                  {/* Post Content */}
                  <div className="px-4 py-3">
                    <p className="font-semibold text-base mb-1" style={{color:"var(--ink)"}}>{item.title}</p>
                    {item.description && (
                      <p className="text-sm mb-3" style={{color:"var(--muted)"}}>{item.description}</p>
                    )}
                    <div className="flex gap-3 mb-3 text-sm flex-wrap">
                      {item.cash_price > 0 && (
                        <span className="bg-terracotta/10 text-terracotta px-3 py-1 rounded-full font-bold">
                          KES {item.cash_price.toLocaleString()} cash
                        </span>
                      )}
                      {item.hp_price > 0 && (
                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold">
                          KES {item.hp_price.toLocaleString()} HP
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Photo Carousel */}
                  <PhotoCarousel 
                    photos={item.photos} 
                    title={item.title}
                    itemId={item.id}
                    slug={slug}
                    initialLikes={item.likes || 0}
                    initialComments={item.comments || []}
                  />
                  
                  {/* Order Button */}
                  <div className="px-4 pb-4">
                    <button 
                      onClick={() => setOrderProduct(item)} 
                      className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-semibold py-2.5 px-4 rounded-lg transition-colors mt-3"
                    >
                      🛒 Order this item
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* In progress - Facebook-style */}
        {inProgress.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold mb-1" style={{color:"var(--ink)"}}>Coming soon 🔨</h2>
            <p className="text-sm mb-4" style={{color:"var(--muted)"}}>These items are still being built. You can request one like them.</p>
            <div className="space-y-4">
              {inProgress.map((item) => (
                <div key={item.id} className="bg-white dark:bg-bark rounded-2xl shadow-md overflow-hidden border border-gray-200 dark:border-white/10 opacity-90">
                  {/* Post Header */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-white/5">
                    {profile.photo_url ? (
                      <img src={profile.photo_url} alt={profile.name} className="h-10 w-10 rounded-full object-cover"/>
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-terracotta flex items-center justify-center font-bold text-white text-sm">
                        {profile.name?.[0]||"F"}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-sm" style={{color:"var(--ink)"}}>{profile.name}</p>
                      <div className="flex items-center gap-2">
                        <StatusPill status="in_progress"/>
                        <span className="text-xs" style={{color:"var(--muted)"}}>•</span>
                        <span className="text-xs" style={{color:"var(--muted)"}}>
                          {new Date(item.created_at).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="px-4 py-3">
                    <p className="font-semibold" style={{color:"var(--ink)"}}>{item.title}</p>
                    {item.description && <p className="text-sm mt-1" style={{color:"var(--muted)"}}>{item.description}</p>}
                  </div>
                  
                  {/* Photos */}
                  <PhotoCarousel 
                    photos={item.photos} 
                    title={item.title}
                    itemId={item.id}
                    slug={slug}
                    initialLikes={item.likes || 0}
                    initialComments={item.comments || []}
                  />
                  
                  {/* Action */}
                  <div className="px-4 pb-4 pt-3">
                    <button onClick={() => setOrderProduct(null)} className="text-terracotta font-semibold text-sm hover:underline">
                      💬 Request something similar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Past work / history - Facebook grid style */}
        {past.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold mb-1" style={{color:"var(--ink)"}}>Product history</h2>
            <p className="text-sm mb-4" style={{color:"var(--muted)"}}>These have been sold or reserved — request something similar anytime.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {past.map((item) => (
                <div key={item.id} className="relative group cursor-pointer" onClick={() => setOrderProduct(null)}>
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    {item.photos && item.photos.length > 0 ? (
                      <img 
                        src={item.photos[0]} 
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col justify-end p-3">
                    <p className="text-white font-semibold text-sm">{item.title}</p>
                    <StatusPill status={item.status}/>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {items.length === 0 && <p className="text-center py-10" style={{color:"var(--muted)"}}>No products posted yet — check back soon.</p>}

        {/* Reviews */}
        <section>
          <h2 className="font-display text-xl font-bold mb-4" style={{color:"var(--ink)"}}>Client reviews</h2>
          <div className="space-y-3 mb-6">
            {reviews.length === 0 && <p className="text-sm" style={{color:"var(--muted)"}}>No reviews yet. Be the first.</p>}
            {reviews.map((r) => (
              <div key={r.id} className="card">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm" style={{color:"var(--ink)"}}>{r.reviewer_name}</p>
                  <Stars rating={r.rating}/>
                </div>
                {r.comment && <p className="text-sm mt-1.5" style={{color:"var(--muted)"}}>{r.comment}</p>}
              </div>
            ))}
          </div>
          {!reviewSent ? (
            <form onSubmit={submitReview} className="card space-y-3">
              <h3 className="font-semibold" style={{color:"var(--ink)"}}>Leave a review</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="label">Your name</label><input className="input" value={reviewName} onChange={(e) => setReviewName(e.target.value)} required/></div>
                <div><label className="label">Rating</label>
                  <select className="input" value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))}>
                    {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                  </select>
                </div>
              </div>
              <div><label className="label">Comment</label><textarea className="input" rows={2} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)}/></div>
              <button className="btn-primary">Post review</button>
            </form>
          ) : <Banner kind="success">Thanks for the review — it now shows on this storefront.</Banner>}
        </section>

        {/* Viral CTA */}
        <div className="card text-center">
          <p className="text-sm" style={{color:"var(--muted)"}}>Want a free storefront like this for your own trade?</p>
          <a href="/signup" className="btn-primary mt-3 inline-block">Create yours free on FundiPro →</a>
          <p className="text-xs mt-2" style={{color:"var(--muted)"}}>Share your link on WhatsApp, Facebook, or anywhere your clients are.</p>
        </div>
      </div>
    </div>
  );
}
