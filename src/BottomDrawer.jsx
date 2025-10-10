import { Component, createElement } from "react";

import { SpringBottomSheet } from "./components/SpringBottomSheet";

import "./ui/BottomDrawer.css";

export class BottomDrawer extends Component {
    render() {
        return (
            <SpringBottomSheet
                openBoolean={this.props.openBoolean}
                blocking={this.props.blocking}
                scrollLocking={this.props.scrollLocking}
                content={this.props.content}
                marginTop={this.props.marginTop?.value}
            />
        );
    }
}
