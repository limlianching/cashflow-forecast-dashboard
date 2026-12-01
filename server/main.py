import duckdb

con = duckdb.connect(':memory:')

# Load CSVs into DuckDB tables
con.execute("CREATE OR REPLACE TABLE main AS SELECT * FROM read_csv_auto(?, ignore_errors=True)", ['Data - Main.csv'])
con.execute("CREATE OR REPLACE TABLE balance AS SELECT * FROM read_csv_auto(?, ignore_errors=True)", ['Data - Cash Balance.csv'])
con.execute("CREATE OR REPLACE TABLE linkage AS SELECT * FROM read_csv_auto(?, ignore_errors=True)", ['Others - Category Linkage.csv'])
con.execute("CREATE OR REPLACE TABLE mapping AS SELECT * FROM read_csv_auto(?, ignore_errors=True)", ['Others - Country Mapping.csv'])
con.execute("CREATE OR REPLACE TABLE rates AS SELECT * FROM read_csv_auto(?, ignore_errors=True)", ['Others - Exchange Rate.csv'])

# merge and clean up the data
con.execute("""
CREATE OR REPLACE TABLE merged AS
SELECT
	STRPTIME(m."File Month", '%A, %d %B, %Y') AS File_month,
	CAST(m."Pstng Date" AS DATE) AS Posting_date,
	ABS(CAST(REPLACE(m."Amount in USD", ',', '') AS DOUBLE)) AS Amount_USD,
	m."Name of offsetting account" AS Offset_account_name,
	c."Category Names" AS Category_name,
	c."Category" AS Category_type,
	cm."Country" AS Country_code
FROM
	(SELECT DISTINCT * FROM main) m
LEFT JOIN
	linkage c ON m."Category Index" = c."ID"
LEFT JOIN
	mapping cm ON m."Name" = cm."Code"
LEFT JOIN
	rates r ON cm."Currency" = r."Code"
WHERE 
	CAST(m."Amount in doc. curr." AS DOUBLE) = CAST(REPLACE(m."Amt in loc.cur.", ',', '') AS DOUBLE)
	AND
	CAST(m."Pstng Date" AS DATE) = CAST(STRPTIME(m."Doc..Date", '%m/%d/%y %H:%M') AS DATE)
	AND
	m."Curr." = m.LCurr
	AND
	ABS(
		CAST(m."Amount in doc. curr." AS DOUBLE) / CAST(r."Rate (USD)" AS DOUBLE) - 
		CAST(REPLACE(m."Amount in USD", ',', '') AS DOUBLE) 
	) < 0.001
""")


con.sql("select * from merged").df().to_csv('output.csv')