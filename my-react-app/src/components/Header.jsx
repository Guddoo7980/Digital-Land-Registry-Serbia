import React from "react";
import "./Header.css";
import flag from "../assets/serbia-flag.svg";

export default function Header() {
  return (
    <header className="hdr">
      <div className="hdrLeft">
        <img className="hdrFlag" src={flag} alt="Serbia" />
        <div className="hdrTitle">Serbia Land Registry</div>
      </div>

      <div className="hdrRight">
        <button className="hdrBtn">
          <span className="hdrBtnIcon">🔒</span>
          Sign In
        </button>
        <button className="hdrBell" aria-label="Notifications">🔔</button>
      </div>
    </header>
  );
}
