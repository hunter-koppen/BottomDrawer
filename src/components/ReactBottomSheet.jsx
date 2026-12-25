import React, { Component, createElement } from "react";

import { BottomSheet } from "react-spring-bottom-sheet-container-ref";
import "react-spring-bottom-sheet-container-ref/dist/style.css";

import { sheetClosed, sheetOpened, sheetOpening } from "./pageIsolation";

export class ReactBottomSheet extends Component {
    containerRef = React.createRef();
    sheetRef = React.createRef();
    state = {
        open: false
    };

    /** This sheet's entry in the list of open sheets. */
    isolation = {};

    componentDidMount() {
        const mxPageContainer = document.querySelector(".mx-page");
        this.containerRef.current = mxPageContainer;
        this.syncOpenState();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.openBoolean !== this.props.openBoolean) {
            this.syncOpenState();
        }
    }

    componentWillUnmount() {
        sheetClosed(this.isolation);
    }

    syncOpenState() {
        const { openBoolean } = this.props;
        if (openBoolean && openBoolean.status === "available" && openBoolean.value !== this.state.open) {
            this.setState({ open: openBoolean.value === true });
        }
    }

    onDismiss = () => {
        this.setState({ open: false });
        if (this.props.openBoolean && !this.props.openBoolean.readOnly) {
            this.props.openBoolean.setValue(false);
        }
    };

    onSpringStart = event => {
        if (event.type === "OPEN" && this.props.blocking) {
            sheetOpening(this.isolation);
        } else if (event.type === "CLOSE") {
            sheetClosed(this.isolation);
        }
    };

    onSpringEnd = event => {
        if (event.type === "OPEN" && this.props.blocking) {
            sheetOpened(this.isolation, this.getRoot());
        }
    };

    getRoot() {
        const content = this.sheetRef.current;
        return content ? content.closest("[data-rsbs-root]") : null;
    }

    render() {
        return (
            <div>
                <BottomSheet
                    className="webbottomsheet"
                    open={this.state.open}
                    onDismiss={this.onDismiss}
                    onSpringStart={this.onSpringStart}
                    onSpringEnd={this.onSpringEnd}
                    blocking={this.props.blocking}
                    scrollLocking={this.props.scrollLocking}
                    initialFocusRef={false}
                    containerRef={this.containerRef}
                >
                    <div ref={this.sheetRef} style={{ display: "contents" }}>
                        {this.props.content}
                    </div>
                </BottomSheet>
            </div>
        );
    }
}
