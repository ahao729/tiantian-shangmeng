import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <img className="brand-logo brand-logo-light" src="/images/logo-full-light.png" alt="天天商盟" width={968} height={333} />
            <div className="footer-slogan">心向商海，行稳致远</div>
            <p>天天商盟——汇聚万企、结盟共赢、赋能成长的企业家资源与成长平台。</p>
          </div>
          <div className="footer-col">
            <h4>平台</h4>
            <ul>
              <li><Link href="/wanqi">万企汇</Link></li>
              <li><Link href="/baitui">百推书院</Link></li>
              <li><Link href="/service">企业服务</Link></li>
              <li><Link href="/founder">创始人</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>支持</h4>
            <ul>
              <li><a href="#">入会指南</a></li>
              <li><Link href="/baitui">课程体系</Link></li>
              <li><a href="#">合作洽谈</a></li>
              <li><a href="#">常见问题</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>联系我们</h4>
            <ul className="footer-contact">
              <li><b>联系电话</b><br />400-000-0000</li>
              <li><b>商务合作</b><br />business@tiantianshangmeng.cn</li>
              <li><b>扫码添加顾问</b>
                <div className="qr">
                  <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="#002653" strokeWidth="3">
                    <rect x="8" y="8" width="26" height="26" /><rect x="62" y="8" width="26" height="26" /><rect x="8" y="62" width="26" height="26" />
                    <rect x="16" y="16" width="10" height="10" fill="#002653" stroke="none" /><rect x="70" y="16" width="10" height="10" fill="#002653" stroke="none" />
                    <rect x="16" y="70" width="10" height="10" fill="#002653" stroke="none" />
                    <rect x="44" y="44" width="8" height="8" fill="#B7A47A" stroke="none" />
                    <rect x="44" y="62" width="18" height="18" /><rect x="62" y="44" width="18" height="18" />
                  </svg>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 天天商盟 Tiantian Business Alliance. 保留所有权利。</span>
          <span>ICP备案号：待备案 ｜ <a href="#">用户协议</a> ｜ <a href="#">隐私政策</a></span>
        </div>
      </div>
    </footer>
  );
}
