"""先运行 python3 christmas_tree.py --build，再使用已安装浏览器的 Playwright 运行本测试。"""
import os
import unittest
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri()


class MobileScene(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.engine = os.getenv("BROWSER", "webkit")
        exe = os.getenv("BROWSER_EXECUTABLE")
        cls.browser = getattr(cls.pw, cls.engine).launch(**({"executable_path": exe} if exe else {}))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.context = self.browser.new_context(
            viewport={"width": 402, "height": 760}, screen={"width": 402, "height": 874},
            device_scale_factor=3, is_mobile=True, has_touch=True, reduced_motion="reduce",
        )
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        if os.getenv("CANVAS_2D"):
            self.page.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext=function(type,...args){
                  return type==='webgl2'?null:get.call(this,type,...args);
                };""")
        self.load()

    def load(self, query=""):
        self.page.goto(URL + query)
        self.page.wait_for_function("typeof state!=='undefined' && state.active")

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def center(self, actor):
        box = self.page.locator("#" + actor).bounding_box()
        return (box["x"] + box["width"]/2, box["y"] + box["height"]/2)

    def test_titles(self):
        for name in [None, "小雨", "  ", "晴 & <枫>"]:
            with self.subTest(name=name):
                if name is not None:
                    self.load("?" + urlencode({"n": name}))
                title = ((name or "").strip() or "轩") + "的圣诞夜"
                self.assertEqual(self.page.title(), title + " · Merry Christmas")
                self.assertEqual(self.page.locator("#scene-name").inner_text(), title)
                self.assertEqual(self.page.locator("#scene-name *").count(), 0)
                self.assertNotIn("轩", self.page.evaluate("state.text + $('tip').textContent"))

    def test_character_taps_render_distinct_art_without_a_wish(self):
        for actor, sprite in [("kitty", "ribbonHeart"), ("bunny", "flame"), ("melody", "petal")]:
            self.page.touchscreen.tap(*self.center(actor))
            self.assertTrue(self.page.evaluate("id=>Number.isFinite(effectStarts[id])", actor))
            self.assertEqual(self.page.evaluate("state.start"), -100)
            self.assertEqual(self.page.locator("dialog[open]").count(), 0)
            # Freeze a mid-effect frame. Draw it twice with and without the appropriate sprite.
            different = self.page.evaluate("""([actor,key])=>{
              cancelAnimationFrame(raf);raf=previous=0;
              effectTime=effectStarts[actor]+1.05;
              paint();
              const withArt=canvas.toDataURL();
              const original=lights[key];
              const empty=surface(64);renderer.upload(empty);
              lights[key]=empty;paint();
              const visible=withArt!==canvas.toDataURL();
              lights[key]=original;effectTime+=5;paint();return visible;
            }""", [actor, sprite])
            self.assertTrue(different, sprite + " must contribute visible pixels")
        self.assertTrue(self.page.evaluate("state.paused && state.time===0"))
        self.page.locator("#kitty").focus()
        for key in ("Enter", "Space"):
            old = self.page.evaluate("effectStarts.kitty")
            self.page.keyboard.press(key)
            self.assertGreater(self.page.evaluate("effectStarts.kitty"), old)
            self.page.wait_for_function("effectTime>effectStarts.kitty+.03")
        self.assertTrue(self.page.evaluate("state.start===-100 && tapLights.length===0"))
        self.assertEqual(self.page.evaluate("charms.length"), 3)

    def test_scene_taps_and_resize(self):
        for w, h in [(402, 702), (874, 368), (320, 568)]:
            self.page.set_viewport_size({"width": w, "height": h})
            self.page.wait_for_function("h=>Math.abs(stageHeight-h)<1", arg=h)
            for actor in ("bunny", "kitty", "melody"):
                x, y = self.center(actor)
                self.assertEqual(self.page.evaluate("([x,y])=>document.elementFromPoint(x,y).id", [x,y]), actor)
            x, y = round(w*.28), round(h*.35)
            self.page.touchscreen.tap(x, y)
            u, v = self.page.evaluate("tapLights.slice(-1).map(p=>[p.u,p.v])[0]")
            self.assertAlmostEqual(u, x/w-.5, delta=.002)
            self.assertAlmostEqual(v, y/h, delta=.002)
            self.assertGreaterEqual(self.page.evaluate("state.start"), 0)
        started = self.page.evaluate("state.start")
        self.page.touchscreen.tap(28, 117)
        self.assertEqual(self.page.evaluate("state.start"), started)
        self.assertGreaterEqual(self.page.evaluate("tapLights.length"), 1)

    def test_touch_motion_and_cancellation(self):
        if self.engine != "chromium":
            self.skipTest("Multi-step touch input uses Chromium's DevTools protocol")
        client = self.context.new_cdp_session(self.page)
        def touch(kind, x=None, y=None):
            client.send("Input.dispatchTouchEvent", {
                "type": kind, "touchPoints": [] if x is None else [{"x": x, "y": y}]})
        # Swipe from a character, cancel a separate press, then tap the rabbit as it jumps away.
        x, y = self.center("bunny")
        touch("touchStart", x, y); touch("touchMove", x+39, y+2); touch("touchEnd")
        self.assertTrue(self.page.evaluate("state.angle!==0 && !Number.isFinite(effectStarts.bunny) && state.start<0"))
        touch("touchStart", 110, 230); touch("touchCancel")
        self.assertTrue(self.page.evaluate("state.drag===null && tapLights.length===0"))
        touch("touchStart", x, y)
        self.page.evaluate("()=>{state.time=3;paint()}")
        touch("touchEnd")
        self.assertTrue(self.page.evaluate("Number.isFinite(effectStarts.bunny) && state.start<0"))
        touch("touchStart", 160, 284); touch("touchMove", 165, 289); touch("touchEnd")
        self.assertTrue(self.page.evaluate("state.start>=0 && tapLights.length===1"))
        self.page.evaluate("()=>{state.start=-100}")
        touch("touchStart", 110, 230)
        self.page.wait_for_function("magic.flying>=0")
        touch("touchEnd")
        self.assertEqual(self.page.evaluate("state.start"), -100)

    def test_garland_speed(self):
        travel = self.page.evaluate("""()=>{
          let spacing=0,travel=0;
          for(const [home,phase] of ribbonStars){
            for(let t=5;t<18;t+=.1){
              const position=ribbonStarPosition(home,phase,t)/(garland.length-1);
              spacing=Math.max(spacing,Math.abs(home-position));
              travel=Math.max(travel,Math.abs(position-ribbonStarPosition(home,phase,t+1)/(garland.length-1)));
            }
          }
          return [spacing,travel];
        }""")
        self.assertLess(travel[0], .01)  # stays within one percent of its home
        self.assertLess(travel[1], .004)  # per second, including while the tree reforms


if __name__ == "__main__":
    unittest.main(verbosity=2)
