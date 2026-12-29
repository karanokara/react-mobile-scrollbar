import { useEffect, useRef, useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from './assets/vite.svg';
import heroImg from './assets/hero.png';
import './css/app.css';
import { Global } from "./Global";
// import { ReactMobileScrollbar } from "../../src/index";
import { ReactMobileScrollbar } from "react-mobile-scrollbar";
import { InputNumber } from "./InputNumber";
import { HexAlphaColorPicker } from "react-colorful";


function App() {
  const originalSetting = {
    autoHide: true,
    barSize: 12,
    barPadding: 0,
    trackInset: 2,
    barColor: "#5e66b010",
    thumbColor: "#bbb5d8ff",
    thumbHoverColor: "#948fd0ff",
    showHorizontal: false,
    enabled: true,
    longContent: true,
    useCustomSetting: true,
  };
  const [setting, setSetting] = useState(originalSetting);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    if (wrapperRef.current) setIsMounted(true);
  }, [wrapperRef.current]);

  return (
    <div id="app-wrapper">
      <div id="docs">
        <div id="spacer" style={{ border: "none" }} />
        <div className="ticks"></div>
        <div id="spacer" />

        <div className="top-bar" style={{ display: "flex", justifyContent: "end" }}>
          <a href="https://www.npmjs.com/package/react-mobile-scrollbar" target="_blank" style={{ marginRight: "0.5rem" }}
            title="Go to NPM">
            <svg
              className="button-icon"
              role="presentation"
              aria-hidden="true"
            >
              <use href="icons.svg#npm-icon"></use>
            </svg>
          </a>

          <a href="https://github.com/karanokara/react-mobile-scrollbar" target="_blank" style={{ marginRight: "0.5rem" }}
            title="Go to Github">
            <svg
              className="button-icon"
              role="presentation"
              aria-hidden="true"
            >
              <use href="icons.svg#github-icon"></use>
            </svg>
          </a>
        </div>
        <section id="center">
          <div className="hero">
            <img src={heroImg} className="base" width="150" height="150" alt="" />
            <img src={reactLogo} className="framework" alt="React logo" />
            <img src={viteLogo} className="vite" alt="Vite logo" />
          </div>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ margin: "0.5rem 0" }}>{Global.title}</h1>

            <div style={{ fontSize: "14px" }}>Version: {Global.packageVersion}</div>

            <p style={{ margin: "0.5rem 0" }}>
              <b>Install:</b> <code>npm install {Global.packageName}</code>
            </p>
          </div>

          {/* <button
            type="button"
            className="counter"
            onClick={() => setCount((count) => count + 1)}
          >
            Count is {count}
          </button> */}
        </section>

        <div id="spacer" style={{ height: 0 }} />

        <div style={{ padding: "1rem", background: "#fff" }}>

          <div style={{ display: "flex", alignItems: "center" }}>
            <h2 style={{ margin: "0 0 1rem 0" }}>Demo Settings</h2>
            <button
              style={{ marginLeft: "auto" }}
              type="button"
              className="counter"
              onClick={() => setSetting(originalSetting)}
            >Reset</button>
          </div>

          <div style={{ fontSize: "12px" }}>

            <div>
              Use custom setting from below <input type="checkbox" checked={setting.useCustomSetting} onChange={(e) => setSetting({ ...setting, useCustomSetting: e.target.checked })} />
            </div>
            <div>
              Enabled <input disabled={!setting.useCustomSetting} type="checkbox" checked={setting.enabled} onChange={(e) => setSetting({ ...setting, enabled: e.target.checked })} />
              <span style={{ marginLeft: "0.5rem" }} />
              Show long content <input disabled={!setting.useCustomSetting} type="checkbox" checked={setting.longContent} onChange={(e) => setSetting({ ...setting, longContent: e.target.checked })} />
            </div>

            <div>Auto hide scrollbar <input disabled={!setting.useCustomSetting} type="checkbox" checked={setting.autoHide} onChange={(e) => setSetting({ ...setting, autoHide: e.target.checked })} /> </div>

            <div >Show horizontal scrollbar <input disabled={!setting.useCustomSetting} type="checkbox" checked={setting.showHorizontal} onChange={(e) => setSetting({ ...setting, showHorizontal: e.target.checked })} /> </div>

            <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem" }}>


              <div style={{ marginTop: "0.25rem" }}>
                <span style={{ marginRight: "0.25rem" }}>Bar size:</span>
                <InputNumber
                  id="track-size-input"
                  wrapperStyle={{ width: "60px" }}
                  value={setting.barSize}
                  min={0}
                  max={100}
                  step={1}
                  precision={0}
                  placeholder="Enter a number"
                  onChange={(val) => setSetting({ ...setting, barSize: val! })}
                  disabled={!setting.useCustomSetting}
                />
              </div>

              <div style={{ marginTop: "0.25rem" }}>
                <span style={{ marginRight: "0.25rem" }}>Bar padding:</span>
                <InputNumber
                  id="track-inset-input"
                  wrapperStyle={{ width: "60px" }}
                  value={setting.barPadding}
                  min={0}
                  max={100}
                  step={1}
                  precision={0}
                  placeholder="Enter a number"
                  onChange={(val) => setSetting({ ...setting, barPadding: val! })}
                  disabled={!setting.useCustomSetting}
                />
              </div>

              <div style={{ marginTop: "0.25rem" }}>
                <span style={{ marginRight: "0.25rem" }}>Track inset:</span>
                <InputNumber
                  id="track-inset-input"
                  wrapperStyle={{ width: "60px" }}
                  value={setting.trackInset}
                  min={0}
                  max={100}
                  step={1}
                  precision={0}
                  placeholder="Enter a number"
                  onChange={(val) => setSetting({ ...setting, trackInset: val! })}
                  disabled={!setting.useCustomSetting}
                />
              </div>

            </div>

            {setting.useCustomSetting &&
              <div style={{ display: "flex", justifyContent: "space-between" }}>

                <div style={{ marginLeft: "0rem", display: "flex", flexDirection: "column" }}>
                  <div >
                    <span style={{ marginRight: "0.25rem", }}>Bar: {setting.barColor}</span>
                    <HexAlphaColorPicker color={setting.barColor} onChange={(c) => setSetting({ ...setting, barColor: c })} />
                  </div>
                </div>

                <div style={{ marginLeft: "0.5rem", display: "flex", flexDirection: "column" }}>
                  <div >
                    <span style={{ marginRight: "0.25rem", }}>Thumb: {setting.thumbColor}</span>
                    <HexAlphaColorPicker color={setting.thumbColor} onChange={(c) => setSetting({ ...setting, thumbColor: c })} />
                  </div>
                </div>

                <div style={{ marginLeft: "0.5rem", display: "flex", flexDirection: "column" }}>
                  <div >
                    <span style={{ marginRight: "0.25rem", }}>Thumb hover: {setting.thumbHoverColor}</span>
                    <HexAlphaColorPicker color={setting.thumbHoverColor} onChange={(c) => setSetting({ ...setting, thumbHoverColor: c })} />
                  </div>
                </div>

              </div>
            }


          </div>

        </div>

        <div className="ticks" />
        <div id="spacer" />

      </div>

      {/* --------------------------------------------------------- */}

      <div id="social">
        <div id="spacer" style={{ border: "none" }} />
        <div className="ticks"></div>
        <div id="spacer" style={{ height: 0 }} />

        <section style={{
          display: "flex",
          alignItems: "center",
        }}>

          <div
            // this is the top container 
            className="scrollbar-container"
            style={{
              display: "flex",
              maxWidth: "100%",
              // alignItems: "center",
              position: "relative",
              border: "1px solid #ccc",
              maxHeight: "600px",
              height: "100%",
              width: "100%",
            }}
          >
            <div
              // this is the scrollable container
              className="my-scrollable-container react-mobile-scrollbar-scroll-container"
              ref={wrapperRef}
              style={{
                // height: "100%",
                maxWidth: "100%",
                padding: "1rem",
                overflow: "auto",       // ← will be managed internally
                boxSizing: "border-box",
                width: "100%",
              }}
            >
              <div
                className="my-scrollable-content"
                style={{
                  width: setting.showHorizontal ? "1000px" : undefined,
                }}>
                <div>
                  <svg className="icon" role="presentation" aria-hidden="true">
                    <use href="icons.svg#documentation-icon"></use>
                  </svg>
                  <h2>Documentation</h2>
                  <p>Your questions, answered</p>
                  <ul>
                    <li>
                      <a href="https://vite.dev/" target="_blank">
                        <img className="logo" src={viteLogo} alt="" />
                        Explore Vite
                      </a>
                    </li>
                    <li>
                      <a href="https://react.dev/" target="_blank">
                        <img className="button-icon" src={reactLogo} alt="" />
                        Learn more
                      </a>
                    </li>
                  </ul>
                </div>

                <div style={{ paddingTop: "2rem" }}>
                  <svg className="icon" role="presentation" aria-hidden="true">
                    <use href="icons.svg#social-icon"></use>
                  </svg>
                  <h2>Connect with us</h2>
                  <p>Join the Vite community</p>
                  <ul>
                    <li>
                      <a href="https://github.com/vitejs/vite" target="_blank">
                        <svg
                          className="button-icon"
                          role="presentation"
                          aria-hidden="true"
                        >
                          <use href="icons.svg#github-icon"></use>
                        </svg>
                        GitHub
                      </a>
                    </li>
                    <li>
                      <a href="https://chat.vite.dev/" target="_blank">
                        <svg
                          className="button-icon"
                          role="presentation"
                          aria-hidden="true"
                        >
                          <use href="icons.svg#discord-icon"></use>
                        </svg>
                        Discord
                      </a>
                    </li>
                    <li>
                      <a href="https://x.com/vite_js" target="_blank">
                        <svg
                          className="button-icon"
                          role="presentation"
                          aria-hidden="true"
                        >
                          <use href="icons.svg#x-icon"></use>
                        </svg>
                        X.com
                      </a>
                    </li>
                    <li>
                      <a href="https://bsky.app/profile/vite.dev" target="_blank">
                        <svg
                          className="button-icon"
                          role="presentation"
                          aria-hidden="true"
                        >
                          <use href="icons.svg#bluesky-icon"></use>
                        </svg>
                        Bluesky
                      </a>
                    </li>
                  </ul>
                </div>

                {setting.longContent &&
                  <div style={{ marginTop: "1rem" }}>
                    <p style={{ textIndent: "40px", marginBottom: "0.5rem" }}>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam tempor tristique finibus. Vestibulum eu rhoncus metus. Fusce a ultrices tortor. Maecenas imperdiet erat ut sodales sollicitudin. Nam eu tempor nulla, sit amet bibendum quam. Pellentesque et sapien a ante luctus lacinia. Duis vel mollis erat. Fusce ultrices felis id tincidunt congue.</p>

                    <p style={{ textIndent: "40px", marginBottom: "0.5rem" }}>
                      Maecenas at ipsum molestie, feugiat turpis rutrum, aliquet metus. Aenean sit amet lorem in mi lobortis eleifend. Phasellus ornare cursus diam id lacinia. In hac habitasse platea dictumst. Proin risus mi, rhoncus et scelerisque in, malesuada at dolor. Donec eu viverra augue, in hendrerit turpis. Cras et velit facilisis, cursus risus id, dignissim turpis. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Cras dolor felis, molestie eget arcu in, cursus porttitor lectus. Pellentesque enim libero, scelerisque id elit eu, bibendum interdum eros. Ut tincidunt magna in arcu ultricies, nec ornare ipsum hendrerit. Duis enim sem, posuere vitae maximus non, fermentum sed purus.
                    </p>

                    <p style={{ textIndent: "40px", marginBottom: "0.5rem" }}>
                      Etiam ultrices turpis non facilisis laoreet. Sed vitae dui et nulla aliquet lobortis. Curabitur vestibulum ante nec nulla iaculis lacinia. Morbi ac massa eros. Suspendisse lobortis feugiat nulla, id venenatis arcu efficitur non. Integer lacus magna, dictum ut libero a, condimentum dignissim enim. In hac habitasse platea dictumst. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Integer scelerisque lorem eros, feugiat faucibus dui feugiat a. Pellentesque et nulla sed nulla cursus luctus nec placerat justo. Nunc non dui risus. Phasellus vulputate bibendum facilisis.
                    </p >

                    <p style={{ textIndent: "40px", marginBottom: "0.5rem" }}>Morbi vestibulum risus at turpis viverra molestie a a risus. Donec commodo ultricies ligula. Proin elementum a arcu et lobortis. Nam convallis dapibus odio, pellentesque gravida velit cursus vel. Curabitur lacinia, erat quis sagittis porttitor, lorem ligula tempus justo, sed fringilla justo magna volutpat purus. Duis in tristique elit. Donec luctus elementum nisl eget accumsan.</p>

                    <p style={{ textIndent: "40px", marginBottom: "0.5rem" }}>Donec auctor vitae ex id semper. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque maximus tristique ipsum, vitae sollicitudin enim blandit a. In tempor pharetra diam, eget rhoncus ante egestas vel. Maecenas sit amet finibus nibh, sed pulvinar augue. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Nulla sit amet volutpat nisl, ut bibendum leo. Vestibulum ante justo, porta sed elit ut, luctus dictum ipsum.</p>
                  </div>
                }

              </div>
            </div>

            {/* Scrollbar — must be LAST child so it renders on top */}
            {isMounted && <ReactMobileScrollbar
              scrollWrapperRef={wrapperRef}
              enabled={setting.useCustomSetting ? setting.enabled : undefined}
              vertical={setting.useCustomSetting ? true : undefined}
              horizontal={setting.useCustomSetting ? true : undefined}
              autoHide={setting.useCustomSetting ? setting.autoHide : undefined}
              barSize={setting.useCustomSetting ? setting.barSize : undefined}
              trackInset={setting.useCustomSetting ? setting.trackInset : undefined}
              styles={setting.useCustomSetting ? {
                bar: {
                  backgroundColor: setting.barColor,
                  padding: setting.barPadding + "px"
                },
                thumb: {
                  backgroundColor: setting.thumbColor,
                  borderRadius: "50px"
                },
                thumbHover: { backgroundColor: setting.thumbHoverColor },
              } : undefined}
              animation={setting.useCustomSetting ? {
                fadeOutDelay: 3000,
                fadeInTransition: "opacity 0.3s ease",
                fadeOutTransition: "opacity 0.6s ease",
              } : undefined}
            />}

          </div>
        </section>
        <div className="ticks" />
        <div id="spacer" />
      </div>
    </div>
  );
}

export default App;
