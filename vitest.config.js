import {defineConfig} from "vite";
import { JSDOM } from 'jsdom';

const dom = new JSDOM();
global.window = dom.window;
global.document = dom.window.document;


export default defineConfig({
    test: {
        environment: 'jsdom',
        testTimeout: 20000
    },
})