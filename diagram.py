"""
diagram.py

Utility script to generate the system architecture diagram for the Family Budget Tracker.
- Shows flow: Fidelity/Chase → Gmail → Google Script Processor → Google Spreadsheet → Node.js App
- Uses Graphviz for diagram rendering.
- Intended for documentation and visualization purposes only.

@author Borislav Sabotinov
"""

from graphviz import Digraph

dot = Digraph(
    "BudgetFlow",
    filename="budget_flow",
    format="png",
    graph_attr={
        "rankdir": "LR",      # left -> right
        "ranksep": "1.0",     # space between ranks (columns)
        "nodesep": "0.6",     # space between nodes in same rank
        "splines": "ortho",   # right-angle connectors
        "concentrate": "true",
        "pad": "0.2"
    },
    node_attr={
        "fontname": "Inter,Arial",
        "fontsize": "10"
    },
    edge_attr={
        "arrowsize": "0.7"
    },
)

def logo_node(name, img, w=0.9, h=0.9):
    # Fixed-size logo box with scaled image
    dot.node(
        name,
        label="",
        image=img,
        shape="box",         # box lets width/height apply
        fixedsize="true",
        width=str(w),
        height=str(h),
        imagescale="true",
        margin="0.03",
        style="rounded"
    )

# --- Sources (Banks) ---
with dot.subgraph(name="cluster_banks") as banks:
    banks.attr(label="Banks", style="dashed")
    logo_node("fidelity", "images/logos/fidelity.jpg", 0.9, 0.9)
    logo_node("chase",    "images/logos/chase.jpg",    0.9, 0.9)

# --- Cloud (Gmail + Script + Sheets) ---
with dot.subgraph(name="cluster_cloud") as cloud:
    cloud.attr(label="Cloud Services", style="dashed")
    logo_node("gmail", "images/logos/gmail.png", 0.8, 0.8)
    cloud.node("script", "Google Apps Script\nfamily_budget_tracker.gs",
               shape="box", style="rounded", margin="0.06")
    cloud.node("sheets", "Google Sheets\nbudget_tracker",
               shape="box", style="rounded", margin="0.06")

# --- Local consumer ---
dot.node("nodeapp", "Node.js Dashboard\n(Beelink / Home LAN)",
         shape="component", margin="0.06")

# --- Edges (Left -> Right flow) ---
dot.edge("fidelity", "gmail")
dot.edge("chase", "gmail")
dot.edge("gmail", "script")
dot.edge("script", "sheets")
dot.edge("sheets", "nodeapp")

dot.render(cleanup=True)
