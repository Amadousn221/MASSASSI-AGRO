'use client';

import Link from 'next/link';

function IconPhone() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 31.568 31.128" fill="currentColor">
      <path d="M26.676,16.564l7.892-7.782L26.676,1V5.669H20.362v6.226h6.314Zm3.157,7a18.162,18.162,0,0,1-5.635-.887,1.627,1.627,0,0,0-1.61.374l-3.472,3.424a23.585,23.585,0,0,1-10.4-10.257l3.472-3.44a1.48,1.48,0,0,0,.395-1.556,17.457,17.457,0,0,1-.9-5.556A1.572,1.572,0,0,0,10.1,4.113H4.578A1.572,1.572,0,0,0,3,5.669,26.645,26.645,0,0,0,29.832,32.128a1.572,1.572,0,0,0,1.578-1.556V25.124A1.572,1.572,0,0,0,29.832,23.568Z" transform="translate(-3 -1)" />
    </svg>
  );
}

function IconEmail() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 31.57 31.13" fill="currentColor">
      <path d="M30.413,4H5.157C3.421,4,2.016,5.751,2.016,7.891L2,31.239c0,2.14,1.421,3.891,3.157,3.891H30.413c1.736,0,3.157-1.751,3.157-3.891V7.891C33.57,5.751,32.149,4,30.413,4Zm0,7.783L17.785,21.511,5.157,11.783V7.891l12.628,9.728L30.413,7.891Z" transform="translate(-2 -4)" />
    </svg>
  );
}

function IconAddress() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 31.57 31.13" fill="currentColor">
      <path d="M5.323,14.341V24.718h4.985V14.341Zm9.969,0V24.718h4.985V14.341ZM2,32.13H33.57V27.683H2ZM25.262,14.341V24.718h4.985V14.341ZM17.785,1,2,8.412v2.965H33.57V8.412Z" transform="translate(-2 -1)" />
    </svg>
  );
}

export default function GroceryContactPage() {
  return (
    <>
      {/* Page Header */}
      <div className="gr-contact-page-header">
        <div className="container-main">
          <h1 className="gr-contact-h1">Contact</h1>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px' }}>
            <Link href="/home/grocery-shop" style={{ color: '#777', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Accueil</Link>
            <span style={{ color: '#bbb' }}>/</span>
            <span style={{ color: '#222' }}>Contact</span>
          </div>
        </div>
      </div>

      {/* Section 1 — Form + Contact Info */}
      <div className="container-main gr-contact-section">
        <h2 className="gr-contact-h2">Préparer votre demande</h2>
        <div className="gr-contact-grid">
          {/* Form */}
          <div className="gr-contact-form-card">
            <form onSubmit={event => event.preventDefault()}>
              <p role="status" style={{ marginBottom: '20px', color: '#555', lineHeight: 1.6 }}>Le canal de contact n’est pas encore ouvert. Ce formulaire de présentation ne transmet aucune donnée.</p>
              <div className="gr-contact-form-row">
                <div>
                  <label htmlFor="contact-name" className="gr-contact-label">Nom *</label>
                  <input disabled id="contact-name"  type="text" placeholder="Nom" className="gr-contact-input" />
                </div>
                <div>
                  <label htmlFor="contact-email" className="gr-contact-label">E-mail *</label>
                  <input disabled id="contact-email"  type="email" placeholder="E-mail" className="gr-contact-input" />
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label htmlFor="contact-phone" className="gr-contact-label">Téléphone *</label>
                <input disabled id="contact-phone"  type="tel" placeholder="Téléphone" className="gr-contact-input" />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label htmlFor="contact-reference" className="gr-contact-label">Référence de demande</label>
                <input disabled id="contact-reference"  type="text" placeholder="Si disponible" className="gr-contact-input" />
              </div>
              <div style={{ marginBottom: '28px' }}>
                <label htmlFor="contact-message" className="gr-contact-label">Votre besoin *</label>
                <textarea disabled id="contact-message"  placeholder="Produits, volumes, activité et secteur de livraison" rows={5} className="gr-contact-input gr-contact-textarea" />
              </div>
              <button type="submit" className="gr-contact-send-btn" disabled>Envoi indisponible</button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="gr-contact-info">
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ color: '#222' }}><IconPhone /></span>
                <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>Téléphone</h3>
              </div>
              <div style={{ paddingLeft: '32px' }}>
                <p style={{ fontSize: '17px', color: '#666', lineHeight: 1.7 }}>À communiquer avant le pilote</p>
                </div>
            </div>
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ color: '#222' }}><IconEmail /></span>
                <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>E-mail</h3>
              </div>
              <div style={{ paddingLeft: '32px' }}>
                <p style={{ fontSize: '17px', color: '#666', lineHeight: 1.7 }}>Adresse professionnelle à confirmer</p>
                </div>
            </div>
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ color: '#222' }}><IconAddress /></span>
                <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>Zone du projet</h3>
              </div>
              <div style={{ paddingLeft: '32px' }}>
                <p style={{ fontSize: '17px', color: '#666', lineHeight: 1.7 }}>Dakar, Sénégal</p>
                <p style={{ fontSize: '17px', color: '#666', lineHeight: 1.7 }}>Secteurs de livraison à définir</p>
                </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .gr-contact-page-header { background-color: rgb(247, 248, 252); padding: 40px 0 50px; text-align: center; }
        .gr-contact-h1 { font-size: 40px; font-weight: 600; color: #222; margin-bottom: 10px; }
        .gr-contact-section { padding-block: 80px; }
        .gr-contact-h2 { font-size: 32px; font-weight: 700; color: #222; text-align: center; margin-bottom: 50px; }
        .gr-contact-grid { display: grid; grid-template-columns: 60% 40%; gap: 50px; align-items: start; }
        .gr-contact-form-card { padding: 36px 40px; box-shadow: 0 2px 20px rgba(0,0,0,0.06); border: 1px solid #f0f0f0; border-radius: 12px; }
        .gr-contact-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        .gr-contact-label { display: block; font-size: 14px; font-weight: 600; color: #222; margin-bottom: 8px; }
        .gr-contact-input { width: 100%; padding: 12px 16px; font-size: 14px; border-radius: 8px; border: 1px solid #e0e0e0; outline: none; color: #222; background: #fff; transition: border-color 200ms ease; }
        .gr-contact-input:focus { border-color: #1B8057; }
        .gr-contact-input::placeholder { color: #bbb; }
        .gr-contact-textarea { resize: vertical; min-height: 130px; }
        .gr-contact-send-btn { padding: 14px 36px; font-size: 15px; font-weight: 600; background: #222; color: #fff; border: none; border-radius: 8px; cursor: pointer; transition: background 250ms ease; }
        .gr-contact-send-btn:hover { background: #1B8057; }
        .gr-contact-info { padding-left: 20px; }
        .gr-contact-map-section { position: relative; width: 100%; height: 550px; background: #f0f0f0; }
        .gr-contact-map-overlay { position: absolute; bottom: 30px; left: 30px; z-index: 5; background: #fff; padding: 36px 38px; width: 370px; box-shadow: 0 4px 20px rgba(0,0,0,0.12); border-radius: 10px; }
        .gr-contact-direction-btn { width: 100%; padding: 16px 0; font-size: 14px; font-weight: 700; background: #222; color: #fff; border: none; border-radius: 40px; cursor: pointer; text-transform: uppercase; letter-spacing: 1px; transition: background 250ms ease; }
        .gr-contact-direction-btn:hover { background: #1B8057; }
        .gr-contact-social-icon { width: 36px; height: 36px; border-radius: 50%; border: 1px solid #e0e0e0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: #555; transition: all 200ms ease; }
        .gr-contact-social-icon:hover { background: #1B8057; color: #fff; border-color: #1B8057; }
        @media (max-width: 991px) {
          .gr-contact-grid { grid-template-columns: 1fr; }
          .gr-contact-info { padding-left: 0; }
        }
        @media (max-width: 749px) {
          .gr-contact-page-header { padding: clamp(28px, 6vw, 40px) 0 clamp(30px, 7vw, 50px); }
          .gr-contact-h1 { font-size: clamp(26px, 6.5vw, 40px); }
          .gr-contact-section { padding-block: clamp(48px, 8vw, 80px); }
          .gr-contact-h2 { font-size: clamp(20px, 5vw, 32px); margin-bottom: clamp(28px, 5vw, 50px); }
          .gr-contact-form-card { padding: 24px 20px; }
          .gr-contact-form-row { grid-template-columns: 1fr; }
          .gr-contact-map-section { height: auto; }
          .gr-contact-map-section iframe { height: 300px; }
          .gr-contact-map-overlay { position: static; width: 100%; border-radius: 0; box-shadow: none; border-top: 1px solid #eee; padding: 28px 24px; }
        }
      `}</style>
    </>
  );
}
